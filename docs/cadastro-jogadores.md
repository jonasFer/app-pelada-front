# Cadastro de jogadores

## Objetivo

Permitir que o administrador organize a pelada mesmo antes de todos os jogadores criarem uma conta. Cada pessoa tem uma conta única quando se registra no aplicativo, mas pode participar de várias peladas com papel e informações próprios em cada uma.

## Conceitos

- **Conta de usuário:** identidade usada para entrar no aplicativo.
- **Jogador:** pessoa cadastrada para participar de uma pelada, com ou sem conta.
- **Vínculo com a pelada:** associação que guarda papel, posição preferida, notas e situação ativa/inativa naquela pelada.

O cadastro sem conta não deve criar credenciais nem permitir acesso ao aplicativo em nome do jogador.

## Fluxo 1 — Administrador adiciona um jogador

1. O administrador entra em uma pelada e abre **Jogadores → Adicionar jogador**.
2. Informa o nome e, quando disponíveis, telefone ou e-mail.
3. Define as informações da participação nessa pelada: papel, posição preferida e notas usadas no sorteio.
4. Confirma o cadastro. O jogador aparece na lista com o status **Sem conta**.
5. O administrador pode incluí-lo em uma rodada e **confirmar ou cancelar sua presença**.

**Regra de presença:** jogador sem conta não confirma a própria presença. Essa ação é responsabilidade do administrador. Ele só participa do sorteio da rodada quando sua presença tiver sido confirmada pelo administrador.

## Fluxo 2 — Jogador assume o perfil existente

1. O administrador compartilha um convite ou código da pelada.
2. O jogador cria uma conta ou entra em uma conta existente e usa o convite.
3. Se houver um cadastro prévio correspondente, o aplicativo apresenta a opção de vinculá-lo à conta. Caso não exista, cria um novo vínculo de jogador para aquela pelada.
4. Quando a correspondência for duvidosa, o vínculo depende de confirmação do administrador. Um convite, nome ou contato coincidente, isoladamente, não deve permitir assumir o histórico de outra pessoa.
5. Após o vínculo, o jogador passa a poder responder à própria presença.

O vínculo deve preservar os registros anteriores do jogador, incluindo partidas, gols e presenças lançadas pelo administrador.

## Perfis e manutenção

- O papel pertence ao vínculo com a pelada: administrador, jogador ou comissão. A mesma conta pode ter papéis diferentes em peladas diferentes.
- Posição preferida e notas para balanceamento são específicas de cada pelada.
- O administrador pode corrigir dados, ajustar notas e marcar o vínculo como inativo.
- Inativar ou retirar alguém da pelada não apaga seu histórico de partidas e gols.
- O fluxo deve impedir que dois usuários assumam o mesmo cadastro de jogador.

## Entrega inicial e evolução

Na primeira entrega, implementar cadastro individual pelo administrador, lista de jogadores, convite/vínculo com conta e confirmação de presença pelo administrador para jogadores sem conta.

Importação de vários jogadores de uma vez e um fluxo automatizado para analisar vínculos duvidosos podem ser adicionados depois. Até lá, o sistema deve bloquear o vínculo automático quando a correspondência não for segura e solicitar a confirmação do administrador.

## Estado atual

Implementado e completo nos dois fluxos, integrado à API real descrita em
`backend/docs/peladas.md`: `/peladas` (criar pelada, entrar com código de
convite, pedir vínculo a um candidato encontrado) e `/peladas/:id`
(cadastrar jogador sem conta, listar, editar notas, inativar/reativar, e
para administradores ver/aprovar/rejeitar pedidos de vínculo). Acessível
pelo item **Peladas** do menu lateral da Home.

`POST /api/peladas/join` agora retorna `pelada_id` em cada candidato de
`candidates_found` (corrigido em `PeladaJoinController.php`), permitindo o
jogador chamar `POST .../link-requests` pela própria tela ("Esse sou eu").
Testado ponta a ponta: admin cadastra jogador sem conta → segundo usuário
cria conta e entra com o código → aparece como candidato → pede vínculo →
admin aprova → badge "Sem conta" desaparece.

Confirmação de presença continua fora de escopo (depende da Agenda, ainda
não planejada). A Home segue usando apenas dados demonstrativos.
