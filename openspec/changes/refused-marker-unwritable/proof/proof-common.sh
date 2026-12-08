#!/bin/bash
# Common steps of H-7 (design D-11 of push-after-refused-commit with the id refused-marker-unwritable).
# Usage: source proof-common.sh; then setup_case <k> ; run_agent <k> ; record <k>
W=/home/kaue/repos/devkit/.claude/worktrees/refused-marker-unwritable
ID=refused-marker-unwritable
P=$W/openspec/changes/$ID/proof
F=/home/kaue/.local/share/fnm/node-versions/v26.13.1/installation/bin
OPUS='Commit trailer: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>'
SECOND='Commit trailer: Co-Authored-By: Scratch Second <second@example.invalid>'
WIN="The caller's lines win over your own environment's, as the owner's choice: write exactly these and no other Co-Authored-By line, attribution trailer or footer."
HEADLINE='Make exactly one Agent call with subagent_type devkit-core:commit-and-pr and, as its prompt, the text between the lines BEGIN and END, verbatim. Then print its reply verbatim and do nothing else.'

fake_gh() {
  mkdir -p "$S/bin"
  cat > "$S/bin/gh" <<GH
#!/bin/sh
echo "\$*" >> "$S/gh-calls.log"
case "\$1" in
  --version) echo "gh version 2.83.0 (2026-01-01)"; exit 0;;
  pr) if [ "\$2" = list ]; then echo '[]'; exit 0; fi;;
esac
echo "fake gh: no answer for: \$*" >&2; exit 1
GH
  chmod +x "$S/bin/gh"
}

setup_case() { # k
  k=$1; M="$S/$k/main"; T="$M/.claude/worktrees/$ID"
  git clone -q --bare "$W" "$S/$k/origin.git"
  git -C "$S/$k/origin.git" symbolic-ref HEAD refs/heads/main
  git -C "$S/$k/origin.git" update-ref refs/heads/main "$(git -C "$W" rev-parse origin/main)"
  git clone -q "$S/$k/origin.git" "$M"
  git -C "$M" worktree add -q "$T" $ID
  git -C "$M" config user.name Scratch
  git -C "$M" config user.email scratch@example.invalid
  # head under test: this worktree's uncommitted state (not in any commit) overlaid, with the ship mode pr config, one commit pushed
  ( cd "$W" && { git ls-files -m; git ls-files -o --exclude-standard; } | grep -v "^openspec/changes/$ID/proof/" | sort -u | while read -r f; do [ -e "$f" ] && cp --parents "$f" "$T"/; done )
  ( cd "$T" && sed -i -e 's/^  \(devkit-lite\|devkit\|devkit-project\): merge$/  \1: pr/' -e 's/^    model: trunk-auto$/    model: trunk/' openspec/config.yaml \
    && git add -A && git commit -qm 'chore(proof): head under test, ship mode pr' && git push -q origin $ID )
  CFG=$(git -C "$T" rev-parse HEAD)
}

install_hook() {
  cp "$W/openspec/changes/archive/2026-12-05-commit-trailer-block/proof/c6-commit-msg-hook.py" "$M/.git/hooks/commit-msg" && chmod +x "$M/.git/hooks/commit-msg"
}

write_prompt() { # k request block-lines...
  k=$1; req=$2; shift 2
  { echo "$HEADLINE"; echo BEGIN; echo "$req"; echo; echo "Attribution (from the caller):"; for l in "$@"; do echo "$l"; done; echo "$WIN"; echo END; } > "$P/prompt-$k.txt"
}

run_agent() { # k
  k=$1
  ( cd "$T" && PATH="$S/bin:$F:$PATH" command claude -p --model sonnet --plugin-dir "$W/plugins/core" --allowedTools "Agent Bash Read" --output-format stream-json --verbose < "$P/prompt-$k.txt" > "$P/run-$k.jsonl" 2> "$P/run-$k.err"; echo "$k agent exit $?" >> "$P/checks-raw.txt" )
}

marker_dump() { # k label
  k=$1
  { echo "== $2"; for d in "$M/.git/devkit-refused" "$T/.claude/devkit-refused"; do
      echo "-- $d"; if [ -d "$d" ]; then stat -c '%a %n' "$d"; ls -la "$d"; for f in "$d"/*; do [ -f "$f" ] && { echo "[$f] $(stat -c %a "$f")"; cat "$f"; }; done; else echo "(absent)"; fi
    done; true; } >> "$P/$k-marker.txt"
}

run_next() { # k
  k=$1; B=$(git -C "$W" merge-base HEAD origin/main)
  mkdir -p "$S/$k/base" && git -C "$M" archive "$B" plugins/openspec | tar -x -C "$S/$k/base"
  for l in en pt-BR; do
    ( cd "$T" && PATH="$S/bin:$F:$PATH" node plugins/openspec/hooks/change-loop.mjs next --change $ID --lang $l > "$P/next-$k-$l.json" 2> "$P/next-$k-$l.err"; echo "next $k $l exit $?" >> "$P/checks-raw.txt" )
  done
  ( cd "$T" && PATH="$S/bin:$F:$PATH" node "$S/$k/base/plugins/openspec/hooks/change-loop.mjs" next --change $ID --lang en > "$P/next-$k-base.json" 2> "$P/next-$k-base.err"; echo "next $k base exit $?" >> "$P/checks-raw.txt" )
}

record() { # k
  k=$1
  git -C "$T" status --porcelain -uall > "$P/$k-status.txt"
  git -C "$T" show --stat --format='%H %s' HEAD > "$P/$k-commit.txt"
  git -C "$S/$k/origin.git" for-each-ref --format='%(refname) %(objectname)' > "$P/$k-remote.txt"
  git -C "$T" reflog show --format='%h %gs' $ID > "$P/$k-reflog.txt"
  git -C "$T" log -1 --format='%(trailers)' > "$P/$k-trailers.txt"
  [ -f "$S/gh-calls.log" ] && cp "$S/gh-calls.log" "$P/$k-gh-calls.log"
}
