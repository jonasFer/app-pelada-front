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
| `src/home/mock.ts`                                | Dados demonstrativos da Home                                                                                                     |
| `src/theme/`                                      | Variáveis de tema Ionic                                                                                                          |
| `tests/`                                          | Testes unitários e de navegador                                                                                                  |

## Limites

O frontend deve consumir a API Symfony para autenticação, peladas, jogadores, presença, partidas e financeiro. Regras como permissão por perfil e sorteio balanceado pertencem ao backend. Os dados em `src/home/mock.ts` servem apenas para validar a interface e devem ser substituídos pela API.

Um usuário poderá participar de mais de uma pelada. Por isso, a Home já apresenta um seletor de pelada; a seleção ainda é local e demonstrativa.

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
