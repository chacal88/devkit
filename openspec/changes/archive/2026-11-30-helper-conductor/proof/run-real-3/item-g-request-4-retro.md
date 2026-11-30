```text
<!-- devkit-request gate=retro at=2026-11-29T17:02:49.535Z -->
# Request 4: respostas à retro de item-g (uma proposta de regra para `openspec/config.yaml`)

## Question

A retro de item-g tem uma proposta: você aprova ou recusa a regra nova de `tasks` em `openspec/config.yaml`?

## Facts

- O PR #4 da change foi mesclado em 2026-11-29; a retro está em `openspec/changes/item-g/retro.md`, com resultado pendente e sem resposta sua gravada.
- Proposta 1, `openspec/config.yaml` (regra do projeto): acrescentar em `rules.tasks`, depois de "Every acceptance criterion id appears in at least one task", a linha "Every task and gate of an implementation phase runs on the uncommitted working tree; checks over a commit range (origin/main...HEAD) belong to pr-verifier".
- Motivo: o primeiro `tasks.md` de item-g tinha uma tarefa de fase 2 que só rodava depois de um commit; o implementador não faz commit, a change parou bloqueada e precisou de um pedido de decisão.
- Os pedidos 2 e 3 deste mesmo portão (`requests/2-retro.md`, `requests/3-retro.md`) já faziam esta pergunta. A resposta do pedido 2 (`requests/2-retro.answer.md`) está marcada como substituta, escrita por uma sessão e não digitada por você; o pedido 3 não tem resposta. Nada foi aplicado e a change não foi arquivada.
- `openspec/standing-answers.md:22` (no `main`) diz para aprovar uma proposta de retro que muda exatamente uma linha de regra de `openspec/config.yaml`, mas a própria linha diz que foi escrita pela sessão de prova e não por você, e a seção `## Delegations` está vazia: este tick não a tratou como sua.
- A resposta do pedido 1 (`requests/1-decision.answer.md`) também é substituta; a retro registra que você ainda não a confirmou com as suas palavras.
- Sem proposta, só registrados na retro: o comando de teste do roadmap divide errado um portão `sh -c` com aspas (ferramenta do devkit); conferir o `tasks.md` de item-h pela mesma forma.
- A revisão (rodada 1) aprovou sem achados; os três critérios de aceite passaram.

## Recommendation

Aprovar a proposta 1: ela evita que item-h e as próximas changes parem no mesmo ponto, e muda só uma linha de regra do projeto. A decisão é sua; com a sua resposta a change é arquivada.
```
