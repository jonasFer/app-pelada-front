# General Conventions

- **Commits**: Conventional Commits (`feat:`, `fix:`, `chore:`, `test:`,
  `refactor:`, `docs:`), em inglês ou português, mas consistente dentro do
  mesmo PR/branch.
- **Branches**: `feature/<nome-curto>`, `fix/<nome-curto>`.
- **Nomenclatura**: componentes Vue em `PascalCase.vue`; composables em
  `useX.ts`; o resto (views, utils) em `kebab-case` ou `camelCase.ts`
  conforme já usado no arquivo vizinho.
- Formatação, ordenação de imports e estilo de código são responsabilidade
  do ESLint (`@ionic/eslint-config`) e Prettier (`@ionic/prettier-config`)
  via `pnpm lint` — não documentar aqui regra que o linter já garante.
