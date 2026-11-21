# Project Context

GiraPelada é um app para organizar peladas (futebol amador): jogadores,
presença e sorteio de times. Este repositório é só o frontend; consome uma
API própria (backend em repositório separado) via REST.

# Stack

- Vue 3.5 + Ionic Vue 9 + Vue Router 5, em TypeScript 5.9 (strict)
- Capacitor 8 (Android/iOS) — build nativo a partir do mesmo código web
- Vite 8 + vite-plugin-pwa (PWA/web) + @vitejs/plugin-legacy
- pnpm (workspace) como package manager
- ESLint 10 (`@ionic/eslint-config`) + Prettier (`@ionic/prettier-config`)
- Vitest 5 (unit, jsdom) + Playwright (e2e)
- Deploy: PWA web + apps nativos Android/iOS via Capacitor
- Backend: API REST própria, autenticação via JWT (access token de vida
  curta + refresh)

# Commands

```
# Install
pnpm install

# Run dev
pnpm dev

# Test
pnpm test            # unit + e2e
pnpm test:unit       # vitest
pnpm test:unit:watch
pnpm test:e2e        # playwright

# Lint + typecheck
pnpm lint            # eslint + typecheck:e2e + prettier --check
pnpm lint:fix

# Build
pnpm build
```

# File Structure

```
src/
  views/       # páginas Ionic (uma por rota)
  router/      # vue-router + ionic/vue-router (lazy-load por rota)
  theme/       # variáveis de tema Ionic (CSS)
  App.vue, main.ts
tests/
  unit/        # vitest (jsdom)
  e2e/         # playwright
android/, ios/ # gerados pelo Capacitor — nunca editar à mão fora de plugins nativos
```

Projeto ainda pequeno (scaffold inicial). Conforme crescer, novas áreas de
domínio (ex.: `partidas`, `jogadores`, `sorteio`) devem virar pastas
feature-based dentro de `src/` (`src/<feature>/{components,composables,api}`)
em vez de crescer `views/`/`components/` genéricas — ver
`.claude/rules/general.md` para convenções de nomenclatura.

# Workflow Rules

- Rotas do Vue Router devem ser lazy-loaded (`component: () => import('...')`),
  exceto a rota inicial — o code-splitting é automático via Vite.
- Rode `pnpm lint` e `pnpm test` antes de considerar qualquer tarefa concluída.
- Corrija bugs escrevendo primeiro um teste (unit ou e2e) que reproduza o
  problema, só então corrija o código.
- Nunca guarde o JWT em `localStorage`/`sessionStorage` no build nativo —
  use storage seguro nativo (ex. Keychain/Keystore via plugin Capacitor).
  Ver `agent_docs/security.md`.

# Additional Context (read on demand)

Detalhes completos vivem fora deste arquivo — leia quando a tarefa exigir:

- Regras de negócio e domínio: `agent_docs/business-rules.md`
- Segurança: `agent_docs/security.md`
- Padrões de engenharia: `agent_docs/engineering-standards.md`
- Arquitetura: `agent_docs/architecture.md`
- Produtividade/ferramentas: `agent_docs/productivity.md`
- Convenções gerais e scoped rules: `.claude/rules/`
