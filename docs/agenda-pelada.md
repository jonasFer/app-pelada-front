# Agenda da pelada (dia, local, horário)

## Objetivo

Hoje `POST /api/peladas` só recebe `name` (ver `backend/docs/peladas.md`). Esta
especificação define os dados de agenda recorrente que faltam: em que dia da
semana, horário e local a pelada acontece. Ainda não implementado — nem no
backend, nem no frontend. Este documento é a referência para quando a
implementação for iniciada dos dois lados.

## Conceito

Não existe campo "é recorrente?" nem opções de frequência (semanal,
quinzenal, mensal). A pelada tem **um dia fixo da semana** e acontece
**toda semana** nesse dia — essa é a única recorrência suportada. Uma
pelada que só acontece esporadicamente, em datas variáveis, está fora do
escopo desta especificação (deixar `schedule` vazio/nulo até existir uma
necessidade real de representar isso).

## Campos

| Campo        | Tipo                                            | Obrigatório | Exemplo         |
| ------------ | ------------------------------------------------ | ----------- | ---------------- |
| `weekday`    | enum: `MON`, `TUE`, `WED`, `THU`, `FRI`, `SAT`, `SUN` | sim (quando a agenda é definida) | `THU`           |
| `start_time` | hora local, `HH:MM`                              | sim         | `19:00`         |
| `end_time`   | hora local, `HH:MM`                              | sim         | `21:00`         |
| `place`      | texto livre                                      | sim         | `Quadra da Orla` |

`end_time` deve ser depois de `start_time` no mesmo dia (a pelada não
atravessa a meia-noite nesta primeira versão).

Esses quatro campos formam um grupo único (`schedule`): ou os quatro estão
preenchidos, ou nenhum está (não existe "dia sem horário").

## Fluxo

1. O administrador cria a pelada informando **apenas o nome**
   (`POST /api/peladas`, fluxo já existente, inalterado).
2. Depois de criada, numa tela de **detalhes/agenda da pelada** (ainda a
   construir), o administrador preenche dia da semana, horário de início,
   horário de fim e local.
3. A partir daí, todo card/resumo da pelada (Home, listagens) pode mostrar
   "toda quinta-feira, 19h às 21h · Quadra da Orla" sem precisar calcular
   nada — é direto do cadastro.

Enquanto a agenda não é preenchida, a pelada existe normalmente (jogadores
podem ser cadastrados, etc.) só sem esse resumo.

## Fora de escopo nesta entrega

- Exceções pontuais (cancelar/mudar só uma ocorrência, feriados).
- Mudar de dia da semana e versionar o histórico de rodadas passadas.
- Qualquer recorrência que não seja semanal.
- Gerar automaticamente os registros de rodada/presença a partir da
  agenda — isso é o módulo de Agenda/presença em si, que depende deste
  cadastro mas é um fluxo separado (ver `docs/README.md`, "Escopo
  planejado").

## Pendências antes de implementar

- **Backend:** `POST /api/peladas` e `PATCH` (ainda não existe endpoint de
  edição da pelada em si, só de membros) precisam aceitar/retornar
  `schedule: { weekday, start_time, end_time, place }`. Ver
  `backend/docs/peladas.md` — combinar o contrato final (nome dos campos,
  validação de `end_time > start_time`, se `place` tem limite de
  tamanho) com o backend antes de codar o frontend.
- **Frontend:** não existe ainda a tela de "detalhes/agenda da pelada"
  nem o endpoint de edição para ela escrever — a resposta do usuário foi
  manter o cadastro de agenda **fora** do formulário de criar pelada
  (`PeladasListPage.vue`), então essa tela é trabalho novo, não um ajuste
  no formulário existente.
