# Arquitetura do frontend

## Stack

- Vue 3 e TypeScript para componentes e estado da interface.
- Ionic Vue para componentes, navegação e interface adaptada a celular.
- Vue Router para as rotas.
- Vite para desenvolvimento e build.
- `vite-plugin-pwa` para manifesto e service worker.
- Capacitor para o futuro empacotamento Android/iOS.

## Estrutura atual

| Local                                             | Responsabilidade                                                                                                                 |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `src/main.ts` e `src/App.vue`                     | Inicialização do Ionic e da aplicação                                                                                            |
| `src/router/index.ts`                             | Rotas e guard de autenticação                                                                                                    |
| `src/shared/`                                     | HTTP client, parsing de erro da API, sessão (token) e componentes de UI (`AppShell`, `StarRating`) compartilhados entre features |
| `src/auth/`                                       | Login, cadastro, forgot/reset password, storage seguro do token                                                                  |
| `src/peladas/`                                    | Peladas e cadastro de jogadores (criar/listar pelada, membros, convite/vínculo)                                                  |
| `src/views/AuthPage.vue`, `ResetPasswordPage.vue` | Telas de autenticação                                                                                                            |
| `src/views/HomePage.vue`                          | Menu lateral e painel inicial                                                                                                    |
| `src/peladas/views/InvitePage.vue`                | Prévia pública do convite e ingresso após confirmação                                                                            |
| `src/theme/`                                      | Variáveis de tema Ionic                                                                                                          |
| `tests/`                                          | Testes unitários e de navegador                                                                                                  |

## Limites

O frontend consome a API Symfony para autenticação, peladas, jogadores, presença e financeiro. Regras como permissão por perfil e sorteio balanceado pertencem ao backend. A Home usa os dados reais da pelada selecionada; o histórico de partidas ainda não foi implementado.

Um usuário pode participar de mais de uma pelada. A Home consulta os dados da pelada escolhida no seletor.

## Pendente — exibição por perfil

Hoje a visibilidade por papel (admin vs. jogador) é resolvida **por
pelada**, dentro de cada tela (`src/peladas/membership.ts`,
`src/peladas/composables/usePeladaRole.ts` — ver `rodada-semana.md`):
nunca se esconde a rota inteira, só ações/seções específicas (ex. botão
de sortear, pedidos de vínculo). Isso cobre o caso de hoje, mas ainda
não decidimos:

- Se o menu lateral (`AppShell.vue`), que é global e não sabe em qual
  pelada o usuário está no momento, algum dia precisa diferenciar itens
  por perfil — e, se precisar, como ele passaria a saber a pelada ativa.
- Se algum dia vai existir um papel/distinção **global** (não ligado a
  uma pelada específica), diferente do que existe hoje.

Decisão de como modelar isso fica para quando surgir um caso concreto —
não implementar preventivamente.
