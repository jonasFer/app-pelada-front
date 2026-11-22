# Integrações pendentes

## Autenticação

Integrado: cadastro, login, forgot/reset password contra a API real
(`backend/docs/autenticacao.md`). Token guardado via `src/auth/token-storage.ts`
(Keychain/Keystore nativo via Capacitor no build nativo; `@capacitor/preferences`
no PWA — essa segunda opção não é criptografada, limitação conhecida).

Pendente: "Continuar com Google" segue só visual — falta Client ID OAuth
real e decidir o formato de retorno do callback (ver
`backend/docs/autenticacao.md`). Refresh automático de JWT expirado também
não está implementado (401 força logout).

## Peladas e jogadores

Integrado contra `backend/docs/peladas.md`, Fluxos 1 e 2 completos: criar/
listar pelada, entrar com código de convite, pedir e aprovar/rejeitar
vínculo, cadastrar/listar/editar/inativar jogador. Falta só rodada/
presença/papel `STAFF`, que dependem da Agenda.

Compartilhamento do convite hoje é só mensagem de texto com o código
(`buildInviteMessage`, `PeladasListPage.vue`) — quem recebe digita o código
manualmente em `joinWithCode`. Link direto (clicar e já entrar na pelada,
com redirect de login/cadastro) está especificado em
`convite-link-direto.md`, nada implementado ainda.

## Agenda da pelada (dia, local, horário)

Implementado nos dois lados — ver `agenda-pelada.md`. `PATCH /api/peladas/{id}`
aceita/retorna `schedule`; tela `PeladaSchedulePage.vue`
(`/peladas/:id/agenda`) no frontend. Ainda não testado ponta a ponta contra
o backend real.

## Dados da Home

Definir contratos da API para listar as peladas do usuário, consultar próxima e última rodada, confirmar presença, obter avisos e consultar situação financeira. Substituir `src/home/mock.ts` por chamadas à API somente após esses contratos estarem definidos.

## Mobile

Definir o identificador definitivo do app, gerar projetos Android/iOS com Capacitor e testar autenticação, navegação e acesso à API em dispositivos. O fluxo Google no mobile exigirá configuração específica das plataformas.
