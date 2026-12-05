#!/bin/sh
# usage: scratch-project.sh <dir> <red|conflict|signal|fetch|no-adr>
# Builds the scratch project of design.md D-15 for one case: <dir>/origin.git (bare), <dir>/p (main checkout) and
# <dir>/scratch-<case> (the change's worktree). <dir> must be a folder under /private/tmp; it is removed and rebuilt.
set -eu
dir=$1
case_=$2
case "$dir" in /private/tmp/*) ;; *) echo "dir must be under /private/tmp" >&2; exit 2 ;; esac
case "$case_" in red|conflict|signal|fetch|no-adr) ;; *) echo "unknown case $case_" >&2; exit 2 ;; esac
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../../../.." && pwd)
id="scratch-$case_"
rm -rf "$dir"
mkdir -p "$dir"
git init -q --bare -b main "$dir/origin.git"
git init -q -b main "$dir/p"
cd "$dir/p"
git config user.name scratch
git config user.email scratch@example.invalid
git config commit.gpgsign false
git remote add origin "$dir/origin.git"

mkdir -p openspec/schemas openspec/changes/archive openspec/specs/pin
cp -R "$root/plugins/openspec/schemas/." openspec/schemas/
: > openspec/changes/archive/.gitkeep
cat > openspec/specs/pin/spec.md <<'EOF'
# pin Specification

## Purpose

The pin of the scratch project of change train-head-gate.

## Requirements

### Requirement: The pin runs

The project SHALL run its pin.

#### Scenario: The pin runs

- **WHEN** the pin runs
- **THEN** it exits
EOF
printf '{"name":"scratch","version":"0.1.0"}\n' > package.json
printf '# Changelog\n' > CHANGELOG.md
printf 'first line\n' > shared.txt
cat > pin.test.mjs <<'EOF'
import { existsSync } from 'node:fs';
process.exit(existsSync('docs/adr/foo.md') ? 0 : 1);
EOF
head_cmd="node pin.test.mjs"
if [ "$case_" = signal ]; then head_cmd="sleep 600"; fi
cat > openspec/config.yaml <<EOF
schema: devkit-lite
devkit:
  release_tag: package.json
  delivery:
    model: trunk
    train: "node pin.test.mjs"
    train_head: "$head_cmd"
EOF
git add -A
git commit -q -m "chore: scratch project"
git push -q origin main
git fetch -q origin

git worktree add -q -b "$id" "$dir/$id" origin/main
cd "$dir/$id"
c="openspec/changes/$id"
mkdir -p "$c/specs/pin"
printf 'schema: devkit-lite\n' > "$c/.openspec.yaml"
stage() { printf '<!-- devkit-stage %s result=passed attempt=1 commit=none -->\n' "$1"; }
{ stage requirements; printf '# Requirements\n\n## Request\n\n> add the branch line\n\n## Acceptance criteria\n\n- AC-1 `branch-line` — `shared.txt` holds the line `branch line %s`.\n' "$id"; } > "$c/requirements.md"
{ stage proposal; printf '# Proposal\n\n## Why\n\nThe scratch case %s of the proof of the simulated train head needs a change of its own.\n\n## What Changes\n\n- One line in `shared.txt`.\n\n## Acceptance criteria\n\n- AC-1 `branch-line` — `shared.txt` holds the line `branch line %s`.\n' "$case_" "$id"; } > "$c/proposal.md"
{ stage specs; printf '## ADDED Requirements\n\n### Requirement: The branch line\n\nThe project SHALL hold the branch line.\n\n#### Scenario: The line is there\n\n- **WHEN** `shared.txt` is read\n- **THEN** it holds the branch line\n'; } > "$c/specs/pin/spec.md"
{ stage tasks; printf '# Tasks\n\n## 1. The line\n\n- [x] 1.1 Append the branch line to `shared.txt`. (AC-1)\n'; } > "$c/tasks.md"
printf '# Release note\n\npacks: []\nrelease: patch\n\n## a branch line\n\n- Repository: one line in `shared.txt`.\n' > "$c/release.md"
printf 'branch line %s\n' "$id" >> shared.txt
if [ "$case_" != no-adr ]; then
  mkdir -p docs/adr
  printf '# ADR [foo]: The scratch record\n\n- Status: accepted\n- Date: 2026-12-04\n- Change: %s\n\n## Context\n\nA record under a placeholder name.\n\n## Decision\n\nIt is numbered at the join.\n' "$id" > docs/adr/foo.md
  { stage decisions; printf '# Decisions\n\n- ADR: `docs/adr/foo.md` - the scratch record\n'; } > "$c/decisions.md"
fi
git add -A
git commit -q -m "feat: $id"
git push -q -u origin "$id"

if [ "$case_" = conflict ]; then
  cd "$dir/p"
  printf 'base line\n' >> shared.txt
  git add shared.txt
  git commit -q -m "chore: a base line"
  git push -q origin main
  git fetch -q origin
fi
if [ "$case_" = fetch ]; then
  git remote set-url origin "$dir/missing.git"
fi

cd "$dir/$id"
openspec validate "$id" --type change --strict
git worktree list
echo "scratch project ready: $dir/$id"
