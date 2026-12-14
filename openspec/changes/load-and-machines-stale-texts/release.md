# Release note

packs:
- devkit-openspec: patch

## The held line of an item not yet ordered no longer offers to start anyway

- **devkit-openspec**: while the machine is loaded, the line the run's session says for a ready item
  not yet ordered (`conduct`) and the held line of the CompozyOS tick (`compozy-tick`) now say that the
  session starts the item once it looks again and the load is below the limit, and no longer offer to start anyway, which never reaches
  such an item. The `next` decision keeps its line and its offer, where start anyway does start the
  held changes. The description of the `machines` setting now says that the list places no change:
  `/devkit status` asks each listed machine and the `checkout` verb reaches a change claimed on one.
  The troubleshooting row of the held start in `docs/openspec-flow.md` says the same. No condition,
  order, hold or exit code changes.
