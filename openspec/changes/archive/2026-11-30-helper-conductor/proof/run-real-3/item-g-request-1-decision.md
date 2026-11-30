```text
<!-- devkit-request gate=decision at=2026-11-29T16:04:03.602Z -->
# Request 1: item-g parou na fase 2, que depende de um commit que ainda não existe

## Question

A change item-g parou em "sem progresso" na fase 2 da implementação: a tarefa 2.1 só pode rodar depois do commit, e o commit vem depois da implementação. Como seguir: ajustar o `tasks.md` (tirar a 2.1/2.9 das fases de implementação ou fazê-las valer na árvore de trabalho) ou fazer o commit da fase 1 e reabrir a change?

## Facts

- Fase 1 feita: `README.md` ganhou a linha `Round 2 line g: first of two sibling lines.` como última linha; tarefas 1.1, 1.2 e 1.3 marcadas.
- Gate 1.9 rodou verde (exit 0) pelo `test-run` e está marcado em `openspec/changes/item-g/tasks.md`.
- A tarefa 2.1 diz "After the change is committed on `item-g`" e usa `git diff origin/main...HEAD`; nada está commitado no branch `item-g`, então o intervalo está vazio.
- O `tdd-implementer` não faz commit; voltou com `Outcome: failure` sem mudar arquivo, e o loop encerrou a change como `blocked` / `no-progress`.
- Nada foi commitado nem enviado; o worktree `.claude/worktrees/item-g` tem ` M README.md` e os arquivos do plano sem commit.
- `item-h` tem a mesma forma de plano (linha irmã no README) e pode parar no mesmo ponto.

## Recommendation

Ajustar o `tasks.md` de item-g para que a fase 2 não dependa de um commit (as verificações sobre `origin/main...HEAD` cabem ao pr-verifier, depois do commit), e reabrir a change; conferir o plano de item-h antes que ele chegue à mesma fase.
```
