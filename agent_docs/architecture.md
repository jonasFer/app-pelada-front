# Architecture

- **Um código-fonte, três destinos**: o mesmo `src/` web (Ionic Vue + Vite)
  é empacotado como PWA (vite-plugin-pwa) e como app nativo Android/iOS via
  Capacitor (`npx cap sync` gera/atualiza `android/` e `ios/` a partir do
  build web). Nunca edite `android/` ou `ios/` à mão para lógica de app —
  só para configuração nativa específica (permissões, ícones, plugins).
- **Estrutura atual**: scaffold inicial, estrutura "por tipo"
  (`views/`, `router/`, `theme/`). Aceitável no tamanho atual. Conforme
  features de domínio (partidas, jogadores, sorteio) forem adicionadas,
  migrar para pastas feature-based (`src/<feature>/{components,composables,api}`)
  em vez de continuar crescendo `views/` genérica — ver `AGENTS.md`.
- **Comunicação com backend**: API REST própria, ainda sem contrato
  fechado. Quando o contrato for definido, documentar aqui os endpoints
  centrais e como o cliente HTTP trata auth/refresh.
- **Decisão deliberada**: usar JWT + refresh em vez de sessão com cookie,
  para funcionar igual em WebView nativo e PWA. Ver riscos e mitigação de
  storage em `agent_docs/security.md`.
