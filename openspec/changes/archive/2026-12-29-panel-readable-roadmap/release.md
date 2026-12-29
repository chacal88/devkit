# Release note

packs:
- devkit-openspec: minor
- devkit-panel: minor

## The panel's roadmap screen explains itself, and its count is the roadmap file's

- **devkit-panel**: the roadmap panel shows one roadmap at a time, picked at the top, each choice with its
  count of open lines. The selected roadmap reads its sentence, `Faltam 9 de 101` (`9 left of 101`) and its
  open lines by a short title with their state in words; a press unfolds a line to its description, its own
  text, its id and, for a change in progress in this clone whose state was read, a press that opens its
  panel; the unfolded row of a change of this clone outside the roadmaps has that press too, when the pane
  holds its state. Every press carries `›` or
  `⌄`. One banner sums every roadmap. Lines whose tick and archive disagree are listed apart, and a branch
  outside the roadmaps says its machine and the day of its last commit. `/devkit-panel status roadmap <name>`
  prints one roadmap by name. The Now box, the counts and
  who-owes lines, the places, the rounds, the dots and the machine row leave this panel, and the pane no
  longer runs `hostname`. It needs the devkit-openspec of this release; an older one reads as a line that
  asks for the update.
- **devkit-openspec**: `roadmap-loop.mjs status --board` prints, per roadmap, `left` (the unticked lines of
  its file), `title`, `about` and `openLines` (`id`, `title`, `description`, `text`), and `lastCommit` on a
  row of `outside`, the day of its branch's last commit or null; `version` stays 1. A line's text may start with a short title in
  bold, a roadmap file may hold its name in bold with one sentence before its first round, and
  `openspec/roadmaps/titles.<lang>.json` may translate them and hold descriptions; none is required. A
  roadmap line claimed by another machine is shown on that machine by the JSON board and, in a project with
  `openspec/roadmap.md`, by `/devkit status`, also when this clone holds a worktree of it, unless a run here holds a place for it; a change
  no roadmap lists is shown so in the `outside` key only. What a run starts and drives is unchanged.
- Repository: titles, descriptions and sentences for the open lines and the six roadmaps, in English and
  Portuguese.
