#!/bin/sh
# Runs each suite test file of the snapshot alone, with the git-counting shim on PATH; waits while a whole suite holds its lock.
S=${SCRATCH:?set SCRATCH to the scratch folder that holds fs/ and tool/}
OUT=$S/tool/out
mkdir -p "$OUT" /var/tmp/gst-measure
cd "$S/fs" || exit 1
for f in $FILES; do
  key=$(echo "$f" | tr '/' '_')
  [ -f "$OUT/$key.done" ] && continue
  while [ -e /var/tmp/devkit-suite/whole-suite.lock ]; do sleep 30; done
  rm -f "$OUT/$key.log" "$OUT/$key.names"
  start=$(date +%s)
  env -u GITHUB_HEAD_REF -u GITHUB_BASE_REF -u GITHUB_EVENT_PATH -u DEVKIT_BRANCH -u DEVKIT_CHANGE \
    TMPDIR=/var/tmp/gst-measure PATH="$S/tool/bin:$PATH" GITCOUNT_LOG="$OUT/$key.log" GITCOUNT_NAMES="$OUT/$key.names" GITCOUNT_CUR="$OUT/$key.cur" \
    node --import "$S/tool/preload.mjs" --test "$f" > "$OUT/$key.tap" 2>&1
  code=$?
  end=$(date +%s)
  echo "$f	exit=$code	secs=$((end - start))	load=$(uptime | sed 's/.*averages: //')" > "$OUT/$key.done"
  cat "$OUT/$key.done"
done
echo MEASURE-DONE
