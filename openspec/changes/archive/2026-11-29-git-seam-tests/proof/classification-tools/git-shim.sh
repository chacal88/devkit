#!/bin/sh
sub=""; skip=0
for a in "$@"; do
  if [ $skip = 1 ]; then skip=0; continue; fi
  case "$a" in -C|-c|--git-dir|--work-tree) skip=1 ;; -*) ;; *) sub="$a"; break ;; esac
done
printf '%s\t%s\n' "$(cat "$GITCOUNT_CUR" 2>/dev/null || echo '<none>')" "$sub" >> "${GITCOUNT_LOG:-/dev/null}"
exec /usr/bin/git "$@"
