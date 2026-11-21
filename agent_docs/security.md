# Security Considerations

- **Autenticação**: JWT emitido pelo backend próprio (access token de vida
  curta + refresh token). Nunca persista o JWT em `localStorage` ou
  `sessionStorage` no build nativo (Android/iOS) — o WebView do Capacitor
  compartilha o mesmo risco de XSS que um navegador comum. Use storage
  nativo seguro (Keychain/Keystore) via um plugin Capacitor dedicado (ex.
  `@capawesome/capacitor-secure-preferences` ou `capacitor-secure-storage`),
  não apenas `@capacitor/preferences`, que não é criptografado.
- **Limitação conhecida no build web/PWA**: esses plugins de storage seguro
  não têm como criptografar dados no navegador — no PWA o token fica
  exposto à mesma superfície de risco de qualquer SPA. Mitigue com token de
  vida curta e HTTPS obrigatório; não trate isso como resolvido.
- **Transporte**: toda comunicação com a API backend deve ser via HTTPS.
  Nunca commitar URLs de API, chaves ou tokens em código — usar variáveis
  de ambiente do Vite (`import.meta.env`, arquivos `.env*` fora do git).
- **Logout**: deve invalidar/revogar o refresh token no backend, não só
  limpar o storage local.
- **Dados sensíveis**: hoje o app lida com dados de cadastro de jogadores
  (PII básica: nome, contato). Ainda não há fluxo de pagamento/rateio —
  quando for implementado, reavaliar este arquivo antes de tocar em
  dados financeiros.
- **Dependências**: projeto usa pnpm; evite instalar pacotes fora do
  lockfile sem revisão (supply-chain), especialmente plugins nativos do
  Capacitor, que têm acesso a APIs sensíveis do dispositivo.
