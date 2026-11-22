# Rodada da semana (presença + sorteio de times)

## Objetivo

Tela acessada ao clicar numa pelada na Agenda (`/peladas/:id/rodada`),
mostrando quem confirmou presença na ocorrência mais próxima e se os times
já foram sorteados.

## Status — módulo fechado nos dois lados (Fases 1, 2 e 3)

Contrato completo do backend em `backend/docs/rodada-semana.md` (repo do
backend). Entrega em fases:

- **Fase 1 (pronta):** `GET /api/peladas/{id}/rodada-atual` — qualquer
  membro da pelada. Retorna/cria a rodada da ocorrência mais próxima a
  partir do `weekday` da agenda, com `id`, `date`, `start_time`,
  `end_time`, `place`, `capacity`, `confirmed_count`, `teams_drawn`
  (sempre `false` por agora) e `players` (`id`, `name`, `presence`,
  `team` — `team` sempre `null` até a Fase 3). 403 se o usuário não for
  membro; 404 se a pelada não tiver `schedule` definido. Pelada ganhou
  `capacity` (opcional), no mesmo `PATCH /api/peladas/{id}` que já define
  `schedule`.
- **Fase 2 (pronta):** `PATCH /api/rodadas/{id}/presencas/{membershipId}`
  — payload `{ "status": "CONFIRMED" | "DECLINED" | "PENDING" }`. O
  próprio jogador altera a própria presença; o administrador da pelada
  altera a de qualquer membro (inclusive sem conta). 403 sem permissão,
  404 rodada/membership inexistente ou de outra pelada, 422 status
  inválido. Resposta 200 no formato de um item de `players[]`.
- **Fase 3 (pronta):** `POST /api/rodadas/{id}/sorteio` — só admin da
  pelada, sem payload. Sorteia os times entre quem está `CONFIRMED`,
  balanceando por `skill_rating` (sem nota conta como 2.5), distribuindo
  em `team_count` grupos reais (letras `"A"` até a letra correspondente
  a `team_count` — ex. `team_count: 3` → `"A"`/`"B"`/`"C"`; corrigido em
  2026-11-21, antes sempre devolvia só 2 grupos fixos). Resposta
  `{ "teams_drawn": true, "team_count": number, "players": [...] }`,
  mesmo shape de `players[]` do `GET .../rodada-atual`. Reexecutar
  sobrescreve o sorteio anterior do zero — sem edição manual pós-sorteio
  nesta entrega. 403 se quem chamar não for admin.

**`team_count` só congela a partir do primeiro sorteio (corrigido em
2026-11-21):** enquanto `teams_drawn` for `false`, todo `GET
.../rodada-atual` (e o próprio `POST .../sorteio`, mesmo sem um `GET`
imediatamente antes) reaplica o `team_count` **atual** da pelada na
rodada — sem perda, já que nada foi sorteado ainda. A partir do primeiro
sorteio (`teams_drawn: true`), o `team_count` daquela distribuição fica
congelado de verdade; reconfigurar a pelada depois não muda mais a
rodada já sorteada. Antes dessa correção, uma rodada criada com o
padrão de 2 times ficava congelada nisso mesmo que a pelada fosse
reconfigurada depois, sem nunca ter sido sorteada — foi o caso real que
identificamos testando com 13 confirmados numa pelada configurada para
4 times.

**Frontend:** `RodadaPage.vue` (`src/peladas/views/RodadaPage.vue`) consome
`peladasApi.getRoundSummary`, `peladasApi.updateRoundPresence` e
`peladasApi.drawRoundTeams` — as três fases reais, sem mock. Cada jogador
na lista de presença ganha os botões "Vou"/"Não vou" quando quem está
logado pode alterar aquela presença (a própria, sempre; a de qualquer um,
se for administrador da pelada — calculado comparando `listMembers` com
`currentUserId` de `useAuth`); nos demais casos, mostra só o badge de
status, somente leitura. Depois de cada alteração, a tela refaz o
`GET .../rodada-atual` para refletir `confirmed_count` atualizado. O
botão "Sortear times" (e "Sortear de novo", depois do primeiro sorteio)
só aparece para quem é administrador; para os demais, uma frase explica
que só o admin pode sortear. Os times sorteados são renderizados
dinamicamente a partir de `round.team_count` (não há mais limite de 2 —
`RoundPlayer.team` é `string | null`, qualquer letra), cada um com uma
cor de um ciclo fixo (`teamColors` no componente). Erros de permissão
(403) e outros aparecem num toast. Tipos em `src/peladas/types.ts`
(`Round`, `RoundPlayer`, `PresenceStatus`, `DrawTeamsResult`).
`Pelada.capacity` adicionado ao tipo, mas ainda sem campo de edição em
`PeladaSettingsPage.vue`.

**Papel do usuário centralizado:** `src/peladas/membership.ts`
(`resolveSelfMembership`, `isAdminMembership`, puras) e
`src/peladas/composables/usePeladaRole.ts` (busca `listMembers` e aplica
o helper) substituem a lógica que antes cada tela resolvia do seu jeito —
`RodadaPage.vue` tinha sua própria busca de membros, `PeladaMembersPage.vue`
inferia admin pelo 403 de `listLinkRequests`. Telas que já carregam
`listMembers` por outro motivo (como `PeladaMembersPage.vue`, pela tabela
de jogadores) usam `resolveSelfMembership` direto sobre essa lista, para
não duplicar a chamada; as demais usam o composable.

**Decisão registrada:** a ação de confirmar/recusar presença vive só em
`RodadaPage.vue` — os botões "Vou"/"Não vou" de `AgendaPage.vue` continuam
decorativos (não têm o `id` da rodada disponível naquela tela). Se isso
incomodar na prática, dá para buscar o resumo da rodada também na Agenda,
mas por ora não há pedido para isso.

Não testado ponta a ponta contra o backend real ainda — só validado com
lint/tipos e testes unitários (`tests/unit/peladas-api.spec.ts`,
`tests/unit/useAuth.spec.ts`).

## Goleiros fora do sorteio + configuração de times/jogadores

Regras de negócio definidas em 2026-11-21. "Ordem de chegada" = check-in
no dia (distinto da confirmação de presença). Entrega em etapas:

- **Etapa 1 (pronta nos dois lados):** `PATCH /api/peladas/{id}` ganhou
  `team_count` (inteiro ≥ 2), `players_per_team` (inteiro positivo) e
  `team_assignment_mode` (`"DRAW"` ou `"ARRIVAL_ORDER"`) — todos
  opcionais e independentes entre si e de `schedule`/`capacity`.
  `capacity` passa a ser calculado (`team_count × players_per_team`)
  quando os dois estiverem definidos, sobrescrevendo qualquer valor
  manual anterior; sem essa configuração, `capacity` continua manual
  como antes. `team_assignment_mode` nasce `"DRAW"` em toda pelada
  (comportamento atual preservado) — `"ARRIVAL_ORDER"` em si (times por
  ordem de chegada) **ainda não está implementado**, só o campo existe.
  422 para `team_count < 2` ou modo inválido; 403 para quem não é admin.
  **Frontend:** `peladasApi.updatePeladaTeamsConfig` e nova seção
  "Configuração de times" em `PeladaSettingsPage.vue`, com os três
  campos e um aviso de que o modo "Ordem de chegada" ainda não monta os
  times automaticamente no app. Tipo `TeamAssignmentMode` e os três
  campos em `Pelada` (`src/peladas/types.ts`).
- **Etapa 2 (em andamento pelo backend):** check-in no dia, distinto da
  presença (`PATCH .../presencas/{membershipId}`). Decisões já
  confirmadas: tanto o próprio jogador quanto o administrador podem
  registrar o check-in; bloqueado com 409 se a presença não estiver
  `CONFIRMED`; a ordem (`arrival_order`) é calculada na leitura, não
  armazenada. Contrato completo ainda não chegou — aguardando.
- **Etapa 3 (pendente):** `POST /api/rodadas/{id}/sorteio` passa a
  ignorar goleiros no balanceamento por nota, distribuindo-os entre os
  times pela ordem de check-in (regra de alternância a confirmar). Vale
  só em peladas no modo `DRAW` (nas `ARRIVAL_ORDER` não há sorteio).
- **Etapa 4 (pendente):** `POST /api/rodadas/{id}/sorteio` numa pelada
  em modo `ARRIVAL_ORDER` — decidir se o backend recusa a chamada
  (409/422) ou se cabe só ao frontend nunca oferecer o botão nesse modo.
- **Fora de escopo por agora:** o fluxo de montagem manual dos times
  pelo administrador, nas peladas por ordem de chegada, fica para uma
  próxima entrega — esta entrega só precisa da configuração existir.

Depende das Etapas 2–4: `RodadaPage.vue` (passa a esconder/mostrar
"Sortear times" conforme o modo, e precisa de uma ação de check-in), e o
tipo `Round` em `src/peladas/types.ts` (ganha informação de check-in por
jogador).

## Fora de escopo (confirmado com o backend)

- Edição manual dos times depois de sorteados — reexecutar o sorteio
  sobrescreve tudo do zero.
- Geração automática de rodadas futuras em lote.
- Histórico de rodadas passadas (placar, gols) — vira o item "Histórico"
  do menu, mencionado em `docs/telas.md`.
