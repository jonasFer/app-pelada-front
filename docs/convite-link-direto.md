# Link direto de convite (deep link) — não implementado

## Objetivo

Hoje (ver `integracoes.md` e `PeladasListPage.vue`) compartilhar um convite só
copia/compartilha uma mensagem de texto com o código (`buildInviteMessage` em
`src/peladas/invite-message.ts`). A pessoa que recebe precisa abrir o app,
estar logada, ir até "Peladas" e digitar o código manualmente em
`joinWithCode`.

Esta especificação é para substituir isso por um **link direto**: a pessoa
clica no link recebido (ex. por WhatsApp) e cai direto na pelada, sem digitar
nada.

## Fluxo proposto

1. O link de convite leva a uma rota com o código embutido, ex.
   `/convite/:invite_code` (ou querystring `?invite=...` — decidir ao
   implementar).
2. **Usuário já logado:** a rota já chama `joinPelada(invite_code)` (fluxo
   existente em `peladasApi.joinPelada`, `PeladasListPage.vue`) e redireciona
   para `/peladas/:id` da pelada. Se `joinPelada` retornar
   `candidates_found`, cai no fluxo de vínculo já existente (Fluxo 2) em vez
   de entrar direto.
3. **Usuário não logado:** redireciona para `/login` guardando o
   `invite_code` pendente (query param de redirect, ex.
   `/login?redirect=/convite/:invite_code`).
4. **Depois de login OU cadastro bem-sucedido** (`useAuth().login` /
   `useAuth().register`, em `src/auth/useAuth.ts`): se havia um
   `invite_code` pendente, chamar `joinPelada` automaticamente antes de
   navegar para a Home — a pessoa entra na pelada sem precisar fazer nada a
   mais.

## Pontos a decidir antes de implementar

- Formato final da URL (`/convite/:code` vs. querystring) e se o link
  compartilhado aponta para a web (PWA) ou precisa de um Universal
  Link/App Link para abrir o app nativo direto (Capacitor) — isso muda a
  configuração de `capacitor.config.ts` e do domínio do deep link.
- O que fazer se o `invite_code` da URL for inválido/expirado no momento do
  login — mensagem de erro específica, sem bloquear o login em si.
- Se o auto-join após cadastro deve valer também para "Continuar com
  Google" (ainda não implementado — ver `telas.md`).
- Onde persistir o `invite_code` pendente entre a navegação para `/login` e
  o retorno (query param é suficiente, ou precisa sobreviver a um reload da
  página).

## Fora de escopo nesta especificação

- Mudar o formato da mensagem de compartilhamento atual
  (`buildInviteMessage`) — ela continua útil como fallback de texto puro;
  o link direto é um reforço, não substitui o código manual.
