#!/bin/bash
# AC-2/AC-5: sorted top-level test names of each original at the base vs. its parts.
B=${1:-70494e10}; H=plugins/openspec/hooks
names() { grep -oE "^test\((['\`\"]).*" | sed -E "s/^test\(//" | sort; }
chk() { local orig=$1; shift
  git show $B:$H/delivery-train-$orig.test.mjs | names > /var/tmp/ds/_base.$$
  : > /var/tmp/ds/_parts.$$; for p in "$@"; do cat $H/$p.test.mjs | names >> /var/tmp/ds/_parts.$$; done; sort -o /var/tmp/ds/_parts.$$ /var/tmp/ds/_parts.$$
  echo "$orig: base $(wc -l < /var/tmp/ds/_base.$$) parts $(wc -l < /var/tmp/ds/_parts.$$)"; diff /var/tmp/ds/_base.$$ /var/tmp/ds/_parts.$$ && echo "$orig: sorted names equal"; rm -f /var/tmp/ds/_base.$$ /var/tmp/ds/_parts.$$; }
chk after delivery-train-after delivery-train-after-citations delivery-train-after-real-run
chk depart delivery-train-depart delivery-train-depart-failures
