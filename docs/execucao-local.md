# Execução local

## Requisitos

- Node.js compatível com as dependências do projeto
- pnpm

Na pasta `frontend`:

```bash
pnpm install
pnpm dev
```

O Vite mostra no terminal a URL e a porta disponíveis. Com a porta padrão livre, use:

- Login/cadastro: `http://localhost:5173/login`
- Home: `http://localhost:5173/home`

O servidor de desenvolvimento atualiza a página quando os arquivos mudam.

## Verificações

```bash
pnpm build
pnpm test:unit
pnpm test:e2e
pnpm lint
```

O teste E2E usa o Chrome instalado no sistema. As configurações estão em `playwright.config.ts`.

## PWA e mobile

O build web/PWA é gerado em `dist/`. O projeto tem Capacitor instalado, mas ainda não possui os diretórios nativos `android/` e `ios/`. O `appId` em `capacitor.config.ts` é provisório e precisa ser definido antes de publicar.
