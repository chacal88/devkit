<!-- devkit-request gate=decision at=2026-11-29T12:29:43.337Z -->
# Request 1: corrigir o gate 1.9 do plano da item-c

## Question

`A change item-c parou em` `blocked` (`no-progress`): `o gate 1.9 do plano não pode passar na árvore final. Quem corrige o texto do gate 1.9 em` `openspec/changes/item-c/tasks.md`, `e de que forma: (a) permitir` `README.md` `no gate, como o 3.9 já faz, ou (b) manter o gate como pré-condição válida só no commit do merge` (`88d2d71`)?

## Facts

- `O entregável está correto`: `openspec/changes/item-c/evidence.md` `registra AC-1, AC-2 e AC-3 como` `pass` `no commit` `c543b39`, `já enviado para` `origin/item-c`. `Não há PR aberto`.
- O gate 1.9 (segunda parte) exige que nada fora de `openspec/changes/item-c/` difira de `origin/main`; na árvore final o `README.md`, que é o próprio entregável, difere, e o comando sai com 1.
- O gate 1.9 passou quando foi rodado na fase 1, antes da edição do README (commit `88d2d71`). Os gates 2.9 e 3.9 passam na árvore final.
- `O verificador gravou` `evidence.md` `com` `result=failed` `por causa dessa linha de gate; o arquivo está no worktree, sem commit`.
- `O laço entregou` `fix-defect` `ao implementador, que não mudou nada: a correção é uma edição do plano aprovado` (`tasks.md`), `fora do que ele pode editar, e ele foi instruído a não mexer no` `README.md` `para fazer o gate passar. O laço então encerrou com` `no-progress`.

## Recommendation

Opção (a): o planejador troca o filtro do gate 1.9 para `grep -v -e '^openspec/changes/item-c/' -e '^README\.md$'`, igual ao 3.9; depois os gates 1.9, 2.9 e 3.9 rodam de novo e a verificação é refeita. É a menor mudança e deixa todos os gates válidos na árvore final.
