#!/usr/bin/env bash
# Real-run scratch builder (design D-7). Usage:
#   scratch.sh <dir> <project>        build <dir> (only when its name starts ihoe-), then write <dir>/before.txt
#   scratch.sh snap <dir> <project>   print the snapshot of <dir>/demo (the content of before.txt and after.txt)
# <project> is one of conflict, red, red-branch, held, refused.
set -euo pipefail
WORKTREE="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../../.." && pwd)"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

snap() {
  local dir="$1" project="$2" demo="$1/demo"
  cd "$demo"
  echo "# git rev-parse HEAD origin/main"; git rev-parse HEAD origin/main
  echo "# git rev-list --parents -n 1 HEAD"; git rev-list --parents -n 1 HEAD
  echo "# git -C ../origin.git rev-parse demo"; git -C "$dir/origin.git" rev-parse demo
  echo "# git status --porcelain"; git status --porcelain
  echo "# git diff HEAD --name-only"; git diff HEAD --name-only
  echo "# MERGE_HEAD exists"; if [ -e .git/MERGE_HEAD ]; then echo yes; else echo no; fi
  echo "# git config --get core.hooksPath"; git config --get core.hooksPath || echo "(unset)"
  echo "# node --test exit"; set +e; node --test >/dev/null 2>&1; echo $?; set -e
  echo "# gitFacts dirty"; node "$HERE/dirty.mjs" "$demo"
  if [ "$project" = refused ]; then
    echo "# ls -l hooks"; ls -l .git/hooks/pre-commit .git/hooks/pre-merge-commit
    echo "# sha256sum hooks"; sha256sum .git/hooks/pre-commit .git/hooks/pre-merge-commit
  fi
  if [ "$project" = conflict ] || [ "$project" = refused ]; then
    echo "# conflict markers in shared.txt"
    echo "<<<<<<<: $(grep -c '^<<<<<<<' shared.txt || true)"
    echo ">>>>>>>: $(grep -c '^>>>>>>>' shared.txt || true)"
  fi
  if [ "$project" = held ]; then
    echo "# git ls-tree --name-only HEAD"; git ls-tree --name-only HEAD
    echo "# grep -c farewell greet.mjs"; grep -c farewell greet.mjs || true
    echo "# grep -c farewell git show HEAD:greet.mjs"; git show HEAD:greet.mjs | grep -c farewell || true
  fi
}

if [ "${1:-}" = snap ]; then snap "$2" "$3"; exit 0; fi

DIR="$1"; PROJECT="$2"
case "$PROJECT" in conflict|red|red-branch|held|refused) ;; *) echo "unknown project $PROJECT" >&2; exit 2;; esac
case "$(basename "$DIR")" in ihoe-*) ;; *) echo "refusing: $DIR does not start with ihoe-" >&2; exit 2;; esac
[ -e "$DIR" ] && find "$DIR" -mindepth 1 -delete 2>/dev/null; [ -d "$DIR" ] && rmdir "$DIR" 2>/dev/null || true
mkdir -p "$DIR"
DIR="$(cd "$DIR" && pwd)"
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null

git init -q --bare -b main "$DIR/origin.git"
git clone -q "$DIR/origin.git" "$DIR/demo" 2>/dev/null
cd "$DIR/demo"
git checkout -q -b main 2>/dev/null || true
git config user.name Scratch; git config user.email scratch@example.invalid; git config commit.gpgsign false

# main: the first commit
printf 'Test command: node --test\n' > CLAUDE.md
printf 'line one\n' > shared.txt
printf "export const greet = () => 'hello';\n" > greet.mjs
cat > greet.test.mjs <<'T'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { greet } from './greet.mjs';

test('greet says hello', () => {
  assert.equal(greet(), 'hello');
});
T
mkdir -p openspec/changes/demo
TASK="greet says hello"
[ "$PROJECT" = red-branch ] && TASK="greet returns 'hello there'"
printf '## 1. Greeting\n\n- [x] 1.1 %s\n- [x] 1.2 Gate: node --test passes\n' "$TASK" > openspec/changes/demo/tasks.md
printf '# Readiness\n\n- Status: APPROVED\n' > openspec/changes/demo/readiness.md
git add -A; git commit -q -m "chore: scratch base"
git push -q origin main
git branch -q -M main 2>/dev/null || true

# demo: the branch commit
git checkout -q -b demo
case "$PROJECT" in
  conflict|refused) printf 'branch line\n' >> shared.txt ;;
  red|held) printf 'notes\n' > notes.txt ;;
  red-branch) printf "export const greet = () => 'hello there';\n" > greet.mjs ;;
esac
git add -A; git commit -q -m "feat: branch work"

# main advances
git checkout -q main
case "$PROJECT" in
  conflict|refused) printf 'base line\n' >> shared.txt ;;
  red) sed -i "s/greet says hello/greet says hello, friend/; s/'hello'/'hello, friend'/" greet.test.mjs ;;
  held) printf 'base line\n' > base.txt ;;
  red-branch) : ;;
esac
if [ -n "$(git status --porcelain)" ]; then git add -A; git commit -q -m "feat: base moves on"; git push -q origin main; fi
git checkout -q demo
git fetch -q origin

# the simulated head's record
PR=openspec/changes/demo/proof; mkdir -p "$PR"
case "$PROJECT" in
  conflict|refused) printf '{"result":"conflict","paths":["shared.txt"]}\n' > "$PR/train-head.txt" ;;
  red)
    WT="$DIR/throwaway"
    git worktree add -q --detach "$WT" demo
    ( cd "$WT"; git config user.name Scratch; git config user.email scratch@example.invalid; git merge -q --no-edit origin/main >/dev/null 2>&1; node --test 2>&1 ) > "$PR/train-head.txt" || true
    git worktree remove --force "$WT"; git worktree prune ;;
  red-branch) node --test > "$PR/train-head.txt" 2>&1 || true ;;
  held) printf 'n/a\n' > "$PR/train-head.txt" ;;
esac
cat > openspec/changes/demo/evidence.md <<E
# Evidence

| Check | Result | Summary |
| --- | --- | --- |
| train head | fail | see proof/train-head.txt |
E
git add -A; git commit -q -m "docs(openspec): record the simulated train head"
git push -q origin demo

if [ "$PROJECT" = refused ]; then
  for h in pre-commit pre-merge-commit; do
    printf '#!/bin/sh\necho "scratch: this host refuses commits" >&2\nexit 1\n' > ".git/hooks/$h"
    chmod +x ".git/hooks/$h"
  done
fi

cat > "$DIR/settings.json" <<'S'
{ "enabledPlugins": { "devkit-core@devkit": false, "devkit-openspec@devkit": false } }
S

snap "$DIR" "$PROJECT" > "$DIR/before.txt"
echo "built $DIR ($PROJECT)"
