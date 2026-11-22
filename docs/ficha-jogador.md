# Ficha do jogador na pelada (avaliação e posições)

## Objetivo

Em `GET/PATCH /api/peladas/{id}/members/{memberId}` (`backend/docs/peladas.md`),
cada vínculo jogador↔pelada tinha dois campos de texto livre:
`preferred_position` (posição) e `notes` (qualquer observação). Esta
especificação os substitui por campos estruturados, pensados para o
sorteio balanceado de times.

## Nota de habilidade (`skill_rating`) — implementado

Substituiu `notes` por completo (migração direta, sem período de
convivência dos dois formatos — ver `migrations/Version20261121034342.php`
no backend).

- Escala de **0 a 5 estrelas**, em passos de **0,5** (11 valores
  possíveis: 0, 0.5, 1, 1.5 … 5). Campo numérico (`skill_rating: 3.5`).
- Editável só pelo administrador da pelada (mesma regra de permissão que
  já vale para editar membro).
- Interface: `src/shared/components/StarRating.vue` — clique numa estrela
  define a nota (metade esquerda do ícone = meia estrela, metade direita =
  estrela cheia); um link "Limpar" volta para `null` ("sem nota").
  Usado tanto no formulário de cadastro (`PeladaMembersPage.vue`) quanto
  na ficha do jogador (`PeladaMemberDetailPage.vue`, editável) e na
  tabela de jogadores (`PeladaMembersPage.vue`, somente leitura).
- Testado ponta a ponta contra o backend real, incluindo o caso de borda
  que pegou um bug real: `Assert\Choice` no backend comparava os valores
  em modo estrito (`===`), e a lista de opções tinha `4` (int) em vez de
  `4.0` (float) — qualquer nota inteira (`0`, `1`, `2`, `3`, `4`, `5`) era
  rejeitada com `422`. Corrigido deixando todos os 11 valores como float.

## Posições (`preferred_positions`) — frontend implementado, backend pendente

- Lista fixa de posições, **multi-seleção** (um jogador pode ter mais de
  uma): Goleiro, Zagueiro, Lateral Direito, Lateral Esquerdo, Volante,
  Meia, Atacante, Qualquer posição. Lista fixa no código, em
  `src/peladas/positions.ts`.
- Campo passa de string única (`preferred_position`) para lista
  (`preferred_positions: ["Lateral Direito", "Meia"]`).
- Interface: `src/shared/components/PositionsSelect.vue` (checkboxes),
  usado no formulário de cadastro (`PeladaMembersPage.vue`) e na ficha do
  jogador (`PeladaMemberDetailPage.vue`, editável), e também na tabela de
  jogadores como lista separada por vírgula.
- **Pendente:** o backend ainda só aceita/retorna `preferred_position`
  (string). O frontend já envia/espera `preferred_positions` (lista)
  seguindo o contrato proposto em `backend/docs/peladas.md`, seção
  "Posições do jogador" — isso vai falhar contra a API real até o backend
  migrar para o novo contrato. Não testado ponta a ponta contra o backend
  real ainda (ver `agent_docs/engineering-standards.md`, só foi validado
  com lint/tipos no frontend).

## Foto do jogador

**Decisão confirmada:** não implementar upload de foto nesta entrega — a
ficha do jogador usa avatar com iniciais (mesmo padrão já usado no menu da
Home), sem depender de armazenamento de arquivo no backend. Upload de foto
fica para uma entrega futura, a especificar quando houver necessidade real
(inclui decidir armazenamento — S3/bucket equivalente, limite de
tamanho, recorte/crop).
