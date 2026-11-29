# Business Rules & Domain Knowledge

O fluxo aprovado de cadastro e vínculo está em
[`docs/cadastro-jogadores.md`](../docs/cadastro-jogadores.md).

A especificação de agenda da pelada (dia da semana, horário, local) está em
[`docs/agenda-pelada.md`](../docs/agenda-pelada.md) — ainda não
implementada.

Regras já definidas:

- Jogadores podem existir na pelada sem conta de acesso.
- Jogadores sem conta não confirmam a própria presença; o administrador faz isso.
- A conta de usuário pode se vincular a várias peladas, com papéis e notas próprios.
- Vincular uma conta a um cadastro prévio preserva o histórico do jogador.
- Vínculos duvidosos exigem confirmação do administrador.
- Inativar um jogador não apaga seu histórico.
- A pelada tem só um dia fixo da semana, que se repete toda semana — não
  há opção de frequência (quinzenal/mensal) nem pelada não recorrente.

Financeiro: mensalidade fixa para membros ativos marcados como mensalistas e rateio separado do custo
de cada rodada entre os confirmados. O administrador registra pagamentos.
Ver `backend/docs/financeiro.md`.

Atualize este arquivo conforme as regras forem definidas com o usuário —
não deixe a lógica de domínio existir só implícita no código.
