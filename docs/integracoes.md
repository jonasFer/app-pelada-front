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

Integrado contra `backend/docs/peladas.md`: criar/listar pelada, entrar com
código de convite, cadastrar/listar/editar/inativar jogador, e
aprovar/rejeitar pedidos de vínculo. Falta o retorno de `pelada_id` em
`candidates_found` (ver limitação em `cadastro-jogadores.md`) e rodada/
presença/papel `STAFF`, que dependem da Agenda.

## Agenda da pelada (dia, local, horário)

Especificado em `agenda-pelada.md`, nada implementado ainda. Falta: o
backend aceitar/retornar `schedule` (dia da semana, horário de início/fim,
local) em `POST /api/peladas` e expor um endpoint de edição da pelada
(hoje só membros têm `PATCH`); no frontend, criar a tela de detalhes/
agenda da pelada.

## Dados da Home

Definir contratos da API para listar as peladas do usuário, consultar próxima e última rodada, confirmar presença, obter avisos e consultar situação financeira. Substituir `src/home/mock.ts` por chamadas à API somente após esses contratos estarem definidos.

## Mobile

Definir o identificador definitivo do app, gerar projetos Android/iOS com Capacitor e testar autenticação, navegação e acesso à API em dispositivos. O fluxo Google no mobile exigirá configuração específica das plataformas.
