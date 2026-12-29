#!/bin/sh
# Builds the scratch project of the second real run (design, "The real runs", run 2) in a new folder.
# usage: scratch-setup.sh <worktree of this change> <new folder> [named-only]
# With `named-only` the project is the second build of case C-12: `bsess` is claimed by linux-box and
# openspec/roadmap.md is removed from the main checkout after the build.
# Needs no account and no network: origin is a bare repository beside the project, and the caller puts
# <new folder>/bin (a gh that exits 1) first on PATH.
set -e
WT=$1; R=$2; MODE=${3:-full}
[ -d "$WT/plugins/openspec" ] && [ ! -e "$R" ] || { echo "usage: scratch-setup.sh <worktree> <new folder> [named-only]" >&2; exit 2; }
mkdir -p "$R/bin"; printf '#!/bin/sh\nexit 1\n' > "$R/bin/gh"; chmod +x "$R/bin/gh"; PATH=$R/bin:$PATH; export PATH
GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.com GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.com
export GIT_AUTHOR_NAME GIT_AUTHOR_EMAIL GIT_COMMITTER_NAME GIT_COMMITTER_EMAIL
git init -q --bare -b main "$R/origin.git"; git init -q -b main "$R/p"; cd "$R/p"; git remote add origin "$R/origin.git"
mkdir -p .claude-plugin plugins openspec/roadmaps openspec/changes/archive/2026-01-02-done1 openspec/changes/archive/2026-01-03-unt
printf '{"name":"scratch","owner":{"name":"t"},"plugins":[{"name":"devkit-openspec","source":"./plugins/openspec"}]}' > .claude-plugin/marketplace.json
ln -s "$WT/plugins/openspec" plugins/openspec
cp -r "$WT/openspec/schemas" openspec/schemas
printf 'schema: devkit\n' > openspec/config.yaml; printf '.claude/\n' > .gitignore
echo 'schema: devkit' > openspec/changes/archive/2026-01-02-done1/.openspec.yaml
echo 'schema: devkit' > openspec/changes/archive/2026-01-03-unt/.openspec.yaml
cat > openspec/roadmap.md <<'M'
# Roadmap

**First name.** First sentence.
**Second name.** Second sentence.

## Round 1: a
- [x] done1 — done
- [ ] unt — archived, not ticked
- [ ] held — **Held here.** text of held
- [ ] far — **Far line.** text of far
- [ ] waits — waits for the owner
- [ ] runs — runs here
- [ ] prev — previous script
- [ ] rdy — ready
M
cat > openspec/roadmaps/beta.md <<'M'
# Roadmap: beta

**Beta lead.** The lead's sentence.

## Round 1: b
- [ ] bsess — session change
M
cat > openspec/roadmaps/titles.pt-BR.json <<'M'
{
  "version": 1,
  "roadmaps": {
    "beta": { "name": "Beta do arquivo de dados", "about": "A frase do arquivo de dados.", "lines": {} },
    "default": { "lines": { "held": { "title": "Segurada aqui (arquivo de dados)", "description": "Descrição do arquivo de dados." } } }
  }
}
M
git add -A; git commit -qm base; git push -q origin main
mk() { git worktree add -q -b "$1" ".claude/worktrees/$1" main; d=.claude/worktrees/$1/openspec/changes/$1; mkdir -p "$d"
  if [ -n "$2" ]; then printf 'schema: devkit\nx-devkit-machine: %s\nx-devkit-version: 0.75.3\nx-devkit-flow: 2\n' "$2" > "$d/.openspec.yaml"; else printf 'schema: devkit\n' > "$d/.openspec.yaml"; fi; }
req() { printf '<!-- devkit-stage requirements result=passed attempt=1 commit=%s -->\n# Requirements\n' "$(git rev-parse HEAD)" > ".claude/worktrees/$1/openspec/changes/$1/requirements.md"; }
fin() { git -C ".claude/worktrees/$1" add -A; git -C ".claude/worktrees/$1" commit -qm "$1"; git -C ".claude/worktrees/$1" push -q origin "$1"; }
ME=$(node -e 'console.log(require("os").hostname().split(".")[0])')
mk held linux-box; req held; fin held
mk far linux-box; req far; fin far
mk waits "$ME"; fin waits
mk runs "$ME"; req runs; fin runs
mk prev; printf '# Proposal\n' > .claude/worktrees/prev/openspec/changes/prev/proposal.md; fin prev
if [ "$MODE" = named-only ]; then mk bsess linux-box; else mk bsess "$ME"; fi; req bsess; fin bsess
mk loose linux-box; fin loose
mk unt "$ME"; req unt; fin unt
git fetch -q origin
mkdir -p .git/devkit; echo '{"version":1,"places":3,"occupied":{"held":{"at":"2026-01-05T00:00:00Z"}}}' > .git/devkit/roadmap-run.json
if [ "$MODE" = named-only ]; then git rm -q openspec/roadmap.md; rm -f .git/devkit/*.json; fi
echo "built $MODE"
