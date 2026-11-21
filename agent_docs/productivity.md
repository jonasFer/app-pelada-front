# Productivity & Tooling

- **Projeto solo, sem issue tracker** — não há Linear/Jira/GitHub Issues em
  uso; decisões e pendências ficam registradas nos próprios `agent_docs/`
  (ex. regras de negócio pendentes em `business-rules.md`).
- **gh CLI**: use se/quando o repositório for publicado no GitHub, para
  PRs e releases a partir do terminal em vez do browser.
- **Capacitor CLI**: `npx cap sync` após mudanças que afetem o build nativo
  (plugins, config em `capacitor.config.ts`); `npx cap open android|ios`
  para abrir no IDE nativo quando precisar depurar algo específico de
  plataforma.
