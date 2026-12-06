# Release note

packs:
- devkit-panel: minor

## the roadmap panel counts the work, names each card's machine and says who owes the next action

- **devkit-panel**: the roadmap panel draws, under the Now box, one line of five counts over every
  roadmap (`entregues · trabalhando · esperando você · na fila · esperando outra change`, in English
  `delivered · working · waiting for you · in line · waiting on another change`), and after the last
  board the line `quem deve: você (n) · agentes (m)` (`who owes: you (n) · agents (m)`), n the changes
  waiting for you and m the other changes in progress. Every card of this clone under In progress ends
  with this machine's name and `Abrir` (`Open`), which shows that change's panel in the pane; a card on
  another machine still reads `aberta em <machine>`, with no press. The pane reads the machine's name
  with `hostname` once when it opens, keeps it in memory only and draws it only on the pane:
  `/devkit-panel status` and the status tool print `esta máquina` (`this machine`), as the pane does
  when the name cannot be read. The card's time in its state is unchanged.
- Repository: the pack's README names the new lines and the new read.
