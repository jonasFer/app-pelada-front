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

## Status — implementado nos dois lados

- **Backend:** `PATCH /api/peladas/{id}` aceita/retorna `schedule`
  (`weekday`, `start_time`, `end_time`, `place`), protegido por
  `PeladaVoter::ADMIN`; `POST`/`GET` também serializam `schedule`. Regra
  "todos ou nenhum" e `end_time > start_time` validadas no backend
  (`ScheduleRequest`, `Pelada::setSchedule()`/`clearSchedule()`).
- **Frontend:** tela dedicada `PeladaSchedulePage.vue`
  (`/peladas/:id/agenda`), acessada pelo botão "Definir agenda"/"Editar
  agenda" no topo de `PeladaMembersPage.vue` — mantida fora do formulário
  de criar pelada, como decidido. Resumo ("Toda quinta-feira, 19h às 21h ·
  Quadra da Orla") exibido em `PeladasListPage.vue` e `PeladaMembersPage.vue`
  via `formatSchedule` (`src/peladas/schedule.ts`). Chamada de API em
  `peladasApi.updatePeladaSchedule` (`src/peladas/api.ts`).
- Validação de `end_time > start_time` também replicada no frontend
  (`PeladaSchedulePage.vue`) para feedback imediato, mas a validação que
  vale é a do backend.
- Não testado ponta a ponta contra o backend real ainda — só validado com
  lint/tipos e teste unitário de `updatePeladaSchedule`
  (`tests/unit/peladas-api.spec.ts`).
