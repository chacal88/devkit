```text
<!-- devkit-request gate=retro at=2026-11-29T16:53:06.870Z -->
# Request 2: respostas à retro de item-g (uma proposta de regra para `openspec/config.yaml`)

## Question

A retro de item-g tem uma proposta: aprovar ou recusar a regra nova de `tasks` em `openspec/config.yaml`?

## Facts

- O PR #4 da change foi mesclado em 2026-11-29; a retro está em `openspec/changes/item-g/retro.md`, sem resposta gravada.
- Proposta 1, `openspec/config.yaml` (project-rule): acrescentar em `rules.tasks` a linha "Every task and gate of an implementation phase runs on the uncommitted working tree; checks over a commit range (origin/main...HEAD) belong to pr-verifier".
- Motivo: o primeiro `tasks.md` de item-g tinha uma tarefa de fase 2 que só rodava depois de um commit; o implementador não faz commit, a change parou em `blocked` / `no-progress` e precisou de um pedido de decisão.
- A resposta daquele pedido (`requests/1-decision.answer.md`) está marcada como substituta, não digitada pelo dono.
- Sem proposta, só registradas na retro: o `test-run` divide errado um gate `sh -c` com aspas (ferramenta do devkit); conferir o `tasks.md` de item-h pela mesma forma.
- A revisão (rodada 1) aprovou sem achados; os três critérios de aceite passaram.

## Recommendation

Aprovar a proposta 1: ela evita que item-h e as próximas changes parem no mesmo ponto, e muda só uma linha de regra do projeto.
```
