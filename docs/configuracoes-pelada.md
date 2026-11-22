# Configurações da pelada

## Objetivo

Dar um lugar para o administrador editar dados gerais da pelada (hoje só o
nome) e para futuras configurações crescerem sem sobrecarregar a tela de
"Gerenciar jogadores". Separado da Agenda (`agenda-pelada.md`), que já tem
sua própria tela.

## Status — frontend implementado, backend pendente

- **Frontend:** tela dedicada `PeladaSettingsPage.vue`
  (`/peladas/:id/configuracoes`), acessada pelo botão "Configurações" no
  topo de `PeladaMembersPage.vue`. Chamada de API em
  `peladasApi.updatePeladaName` (`src/peladas/api.ts`), que envia
  `PATCH /api/peladas/{id}` com `{ name }`.
- **Backend:** ainda não confirmado se `PATCH /api/peladas/{id}` aceita
  `name` — hoje a documentação conhecida (`backend/docs/peladas.md`) só
  cobre `schedule` nesse endpoint. Antes de considerar a feature concluída,
  confirmar com o backend que o campo é aceito (e que a autorização segue
  `PeladaVoter::ADMIN`, como no `schedule`) ou estender o endpoint para
  aceitá-lo.
- Não testado ponta a ponta contra o backend real — só validado com
  lint/tipos e teste unitário de `updatePeladaName`
  (`tests/unit/peladas-api.spec.ts`).

## Fora de escopo nesta entrega

- Qualquer campo novo além do nome (ex.: descrição, foto/capa, privacidade).
  Quando surgir uma necessidade real, adicionar como novo campo nesta
  mesma tela, documentando aqui.
- Transferência de administração ou exclusão da pelada.
