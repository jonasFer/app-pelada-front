# Ficha do jogador na pelada (avaliação e posições)

## Objetivo

Hoje, em `GET/PATCH /api/peladas/{id}/members/{memberId}`
(`backend/docs/peladas.md`), cada vínculo jogador↔pelada tem:

- `preferred_position`: texto livre, uma posição só.
- `notes`: texto livre, usado para qualquer observação ("joga de goleiro,
  chega atrasado").

Esta especificação substitui os dois por campos estruturados, pensados
para o sorteio balanceado de times. **Ainda não implementado** — nem no
backend, nem no frontend. A tela de detalhes do jogador (`docs/telas.md`,
seção "Ficha do jogador") já existe e edita os campos atuais; quando o
backend expuser os campos novos, essa tela passa a usar os campos abaixo
no lugar.

## Campos novos

### Nota de habilidade (substitui `notes`)

- Escala de **0 a 5 estrelas**, em passos de **0,5** (11 valores
  possíveis: 0, 0.5, 1, 1.5 … 5).
- Campo numérico (ex.: `skill_rating: 3.5`), não texto.
- **Decisão confirmada:** substitui `notes` por completo — não há mais
  campo de observação livre. Se depois surgir a necessidade de anotar algo
  como "chega atrasado" sem afetar o sorteio, isso é um campo novo a
  discutir separadamente (não reaproveitar `skill_rating` para isso).
- Visível e editável só pelo administrador da pelada (mesma regra de
  permissão que já vale para editar membro hoje).

### Posições (substitui `preferred_position`)

- Lista fixa de posições, **multi-seleção** (um jogador pode ter mais de
  uma):

  1. Goleiro
  2. Zagueiro
  3. Lateral Direito
  4. Lateral Esquerdo
  5. Volante
  6. Meia
  7. Atacante
  8. Qualquer posição

- Campo passa de string única para lista (ex.:
  `preferred_positions: ["Lateral Direito", "Meia"]`).
- Esta lista é fixa no código (frontend e backend), não cadastrada pelo
  usuário. Adicionar/remover posição é uma mudança de deploy, não de dado.

## Foto do jogador

**Decisão confirmada:** não implementar upload de foto nesta entrega — a
ficha do jogador usa avatar com iniciais (mesmo padrão já usado no menu da
Home), sem depender de armazenamento de arquivo no backend. Upload de foto
fica para uma entrega futura, a especificar quando houver necessidade real
(inclui decidir armazenamento — S3/bucket equivalente, limite de
tamanho, recorte/crop).

## Pendências antes de implementar

- **Backend:** trocar `notes` por `skill_rating` (numérico, 0–5, passo
  0,5) e `preferred_position` por `preferred_positions` (lista, restrita
  aos 8 valores fixos acima) em `GET/PATCH .../members`. Definir se isso é
  uma migração (campos antigos somem) ou convivência temporária — dado que
  a decisão foi **substituir** `notes`, o caminho mais simples é migração
  direta, sem período de transição com os dois formatos.
- **Frontend:** trocar o campo de notas por um seletor de estrelas (0–5,
  passo 0,5) e o input de posição por um multi-select com as 8 opções
  fixas, na tela de detalhes do jogador (`PeladaMemberDetailPage.vue`).
