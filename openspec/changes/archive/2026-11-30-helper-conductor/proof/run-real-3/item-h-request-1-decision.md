```text
<!-- devkit-request gate=decision at=2026-11-29T16:28:43.051Z -->
# Request 1: item-h, trocar o trecho do portão 1.9 que tem barra vertical

## Question

A demonstração de item-h não consegue registrar um dos portões porque o comando dele contém uma barra vertical (`|`). Posso mandar o plano trocar esse trecho do portão 1.9 por uma forma sem barra vertical, ou você prefere corrigir o verificador de entrega do devkit?

## Facts

- A linha pedida está no `README.md` do branch `item-h` (commit `d6de682`), uma vez, como última linha; os três critérios de aceite (AC-1, AC-2, AC-3) estão provados em `openspec/changes/item-h/evidence.md`.
- Os portões 1.9 e 2.9 rodaram verdes, parte por parte.
- O trecho `test -z "$(tail -c 1 README.md | tr -d '\n')"` do portão 1.9 (`openspec/changes/item-h/tasks.md:14`) tem linha de aprovação na tabela de portões, mas o verificador de entrega (`deliver-check.mjs`) separa as células da tabela em cada `|` e não aceita `\|`; por isso nunca encontra o comando inteiro numa célula e devolve a demonstração para ser refeita.
- A demonstração já foi entregue duas vezes; uma terceira daria o mesmo resultado. Não há nada mais a corrigir em `evidence.md`.
- Nada foi mesclado; não há pull request aberto. As revisões ainda não rodaram.

## Recommendation

Trocar no `tasks.md` de item-h o trecho por `test "$(tail -c 1 README.md)" = ""` (verdadeiro quando o último byte é uma quebra de linha, sem barra vertical), rodar o portão de novo e refazer a linha da demonstração. É a menor mudança e fica dentro desta change. A correção do verificador (aceitar `\|` nas tabelas) vale à parte, no devkit, porque o mesmo limite atinge qualquer portão com barra vertical.
```
