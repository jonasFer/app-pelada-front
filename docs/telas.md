# Telas e estado atual

## Login e cadastro — `/login`

Alternância entre entrar e criar conta, e-mail/senha integrados à API
(`/api/login`, `/api/register`), com mensagens de erro específicas para
credenciais inválidas (401), e-mail já cadastrado (409) e violação de
validação (422). "Esqueceu a senha?" chama `/api/forgot-password` e sempre
mostra mensagem genérica, sem revelar se o e-mail existe. "Continuar com
Google" segue apenas visual — aguarda credenciais OAuth reais no backend.

## Redefinir senha — `/reset-password?token=...`

Formulário de nova senha chamando `/api/reset-password`, usado pelo link
que o usuário recebe (envio de e-mail ainda não implementado no backend).

## Home — `/home`

Rota protegida: exige sessão (redireciona para `/login` sem token).

O menu lateral apresenta Início, Peladas, Agenda, Presença, Times,
Histórico e Financeiro. No celular, ele abre pelo botão no topo. Apenas o
item **Peladas** navega de fato (para `/peladas`); os demais ainda só
destacam o item selecionado.

O painel mostra duas peladas demonstrativas, com:

- Próxima pelada: horário, local, vagas e presença.
- Última pelada: placar, partidas, gols e destaque.
- Avisos: presença pendente e mensalidade em aberto, quando aplicáveis.
- Acessos rápidos: presença, times e financeiro.

A confirmação de presença altera apenas o estado da página. Atalhos de
acesso rápido ainda não têm telas de destino. O texto “Dados de
demonstração” identifica esse estado para quem estiver avaliando a
interface. "Sair" encerra a sessão de verdade e volta para `/login`.

## Peladas — `/peladas`

Lista as peladas do usuário (`GET /api/peladas`), com formulário para criar
uma nova pelada e outro para entrar usando um código de convite
(`POST /api/peladas/join`). Quando o convite encontra cadastros
compatíveis (`candidates_found`), a tela lista os candidatos com um botão
"Esse sou eu" que pede o vínculo (`POST .../link-requests`); o pedido fica
pendente até o administrador da pelada aprovar.

## Jogadores da pelada — `/peladas/:id`

Formulário para o administrador cadastrar um jogador sem conta (Fluxo 1),
com nota de habilidade em estrelas (0–5, passos de 0,5), e tabela de
jogadores com badge "Sem conta"/"Inativo" e a nota de cada um (estrelas
somente leitura). Cada linha tem só um ícone de "ver detalhes", que leva
para a ficha do jogador — edição de posição/nota e inativar/reativar
saíram da tabela e ficaram concentradas lá. Administradores também veem e
podem aprovar/rejeitar pedidos de vínculo pendentes; para quem não é
administrador essa seção fica oculta (a API responde 403 e a tela trata
isso silenciosamente).

## Agenda da pelada — `/peladas/:id/agenda`

Formulário para o administrador definir dia da semana, horário de início/fim
e local (recorrência semanal fixa, ver `agenda-pelada.md`), ou remover a
agenda já definida. Acessado pelo botão "Definir agenda"/"Editar agenda" no
topo de "Jogadores da pelada". O resumo (ex. "Toda quinta-feira, 19h às 21h
· Quadra da Orla") aparece ali e na lista de peladas quando a agenda está
preenchida.

## Configurações da pelada — `/peladas/:id/configuracoes`

Formulário para o administrador editar o nome da pelada (ver
`configuracoes-pelada.md`; depende de confirmação do backend aceitar `name`
em `PATCH /api/peladas/{id}`). Acessado pelo botão "Configurações" no topo
de "Jogadores da pelada", ao lado de "Definir agenda"/"Editar agenda".
Espaço reservado para futuras configurações além do nome.

## Ficha do jogador — `/peladas/:id/jogadores/:memberId`

Dados do jogador **dentro daquela pelada** (telefone, e-mail, papel, data
de cadastro), com avatar de iniciais (sem upload de foto — ver
`ficha-jogador.md`). Administrador edita posições preferidas (multi-seleção, lista fixa — ver
`ficha-jogador.md`; aguardando o backend migrar para o novo contrato
`preferred_positions`) e a nota de habilidade em estrelas, e pode inativar/reativar o jogador nesta pelada.
