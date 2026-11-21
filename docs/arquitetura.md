# Arquitetura do frontend

## Stack

- Vue 3 e TypeScript para componentes e estado da interface.
- Ionic Vue para componentes, navegação e interface adaptada a celular.
- Vue Router para as rotas.
- Vite para desenvolvimento e build.
- `vite-plugin-pwa` para manifesto e service worker.
- Capacitor para o futuro empacotamento Android/iOS.

## Estrutura atual

| Local | Responsabilidade |
| --- | --- |
| `src/main.ts` e `src/App.vue` | Inicialização do Ionic e da aplicação |
| `src/router/index.ts` | Rotas `/`, `/login` e `/home` |
| `src/views/AuthPage.vue` | Interface de login e cadastro |
| `src/views/HomePage.vue` | Menu lateral e painel inicial |
| `src/home/mock.ts` | Dados demonstrativos da Home |
| `src/theme/` | Variáveis de tema Ionic |
| `tests/` | Testes unitários e de navegador |

## Limites

O frontend deve consumir a API Symfony para autenticação, peladas, jogadores, presença, partidas e financeiro. Regras como permissão por perfil e sorteio balanceado pertencem ao backend. Os dados em `src/home/mock.ts` servem apenas para validar a interface e devem ser substituídos pela API.

Um usuário poderá participar de mais de uma pelada. Por isso, a Home já apresenta um seletor de pelada; a seleção ainda é local e demonstrativa.
