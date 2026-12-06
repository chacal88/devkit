# Release note

packs:
- devkit-openspec: patch

## devkit-reviews fails on a train_head value the delivery checker refuses

- **devkit-openspec**: with the train on, `devkit-reviews` (`deliver-check.mjs --ci`) now fails a
  change on a devkit script whose `openspec/config.yaml` declares a `devkit.delivery.train_head`
  value the delivery checker refuses (a quote it never closes, or a `|`), with or without an added
  decision record: item 1 is open and its reason names the setting and the value, in the words the
  local checker refuses it with. CI judged that value as no key before, so a pull request passed with
  a configuration the local loop reports as an error. A project with no train, no key or an accepted
  value, and a change on another script, are judged as before.
