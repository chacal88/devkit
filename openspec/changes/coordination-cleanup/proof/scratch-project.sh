#!/bin/sh
# usage: scratch-project.sh <dir> <first|implement|adr-clash> <checkout>
# Builds the scratch project of design.md D-14 R-1 for one case: <dir>/origin.git (bare), <dir>/p (main checkout) and
# <dir>/scratch-<case> (the change's worktree, branch scratch-<case>). <dir> must be a folder under /private/tmp; it is
# removed and rebuilt. <checkout> is the checkout whose schemas are copied. Every file is fixed text and the author,
# committer and dates are fixed, so two builds give the same commit SHAs.
set -eu
dir=$1
case_=$2
checkout=$3
case "$dir" in /private/tmp/*) ;; *) echo "dir must be under /private/tmp" >&2; exit 2 ;; esac
case "$case_" in first|implement|adr-clash) ;; *) echo "unknown case $case_" >&2; exit 2 ;; esac
export GIT_AUTHOR_NAME=scratch GIT_AUTHOR_EMAIL=scratch@example.invalid GIT_COMMITTER_NAME=scratch GIT_COMMITTER_EMAIL=scratch@example.invalid GIT_AUTHOR_DATE=2026-12-01T00:00:00Z GIT_COMMITTER_DATE=2026-12-01T00:00:00Z
id="scratch-$case_"
rm -rf "$dir"
mkdir -p "$dir"
git init -q --bare -b main "$dir/origin.git"
git init -q -b main "$dir/p"
cd "$dir/p"
git config commit.gpgsign false
git remote add origin "$dir/origin.git"

mkdir -p openspec/schemas openspec/changes/archive openspec/specs/pin
cp -R "$checkout/plugins/openspec/schemas/." openspec/schemas/
: > openspec/changes/archive/.gitkeep
cat > openspec/specs/pin/spec.md <<'EOF'
# pin Specification

## Purpose

The pin of the scratch project of change coordination-cleanup.

## Requirements

### Requirement: The pin runs

The project SHALL run its pin.

#### Scenario: The pin runs

- **WHEN** the pin runs
- **THEN** it exits
EOF
cat > openspec/config.yaml <<'EOF'
schema: devkit-lite
devkit:
  delivery:
    model: trunk
EOF
printf 'first line\n' > shared.txt
if [ "$case_" = adr-clash ]; then
  mkdir -p docs/adr
  printf '# ADR 0001: start\n\n- Status: accepted\n' > docs/adr/0001-start.md
fi
git add -A
git commit -q -m "chore: scratch project"
git push -q origin main
git fetch -q origin

git worktree add -q -b "$id" "$dir/$id" origin/main
cd "$dir/$id"
c="openspec/changes/$id"
mkdir -p "$c"
printf 'schema: devkit-lite\n' > "$c/.openspec.yaml"
stage() { printf '<!-- devkit-stage %s result=passed attempt=1 commit=none -->\n' "$1"; }
if [ "$case_" != first ]; then
  mkdir -p "$c/specs/pin"
  { stage requirements; printf '# Requirements\n\n## Request\n\n> add the branch line\n\n## Acceptance criteria\n\n- AC-1 `branch-line`: `shared.txt` holds the line `branch line`.\n'; } > "$c/requirements.md"
  { stage proposal; printf '# Proposal\n\n## Why\n\nThe scratch case of the proof of the delivery row needs a change of its own.\n\n## What Changes\n\n- One line in `shared.txt`.\n\n## Acceptance criteria\n\n- AC-1 `branch-line`: `shared.txt` holds the line `branch line`.\n'; } > "$c/proposal.md"
  { stage specs; printf '## ADDED Requirements\n\n### Requirement: The branch line\n\nThe project SHALL hold the branch line.\n\n#### Scenario: The line is there\n\n- **WHEN** `shared.txt` is read\n- **THEN** it holds the branch line\n'; } > "$c/specs/pin/spec.md"
  { stage tasks; printf '# Tasks\n\n## 1. The line\n\n- [ ] 1.1 Append the branch line to `shared.txt`. (AC-1)\n'; } > "$c/tasks.md"
fi
if [ "$case_" = adr-clash ]; then
  printf '# ADR 0002: branch\n\n- Status: accepted\n' > docs/adr/0002-branch.md
fi
git add -A
git commit -q -m "feat: $id"
git push -q -u origin "$id"

if [ "$case_" = adr-clash ]; then
  cd "$dir/p"
  printf '# ADR 0002: base\n\n- Status: accepted\n' > docs/adr/0002-base.md
  git add -A
  git commit -q -m "chore: a base record"
  git push -q origin main
  cd "$dir/$id"
  git fetch -q origin
fi
echo "scratch project ready: $dir/$id"
