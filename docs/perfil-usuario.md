# Perfil do usuário logado

## Objetivo

Exibir o nome do usuário logado no menu lateral (onde hoje aparece "Gira
Pelada" fixo), com "Sair" acessível ao clicar nesse nome. Para isso o
frontend precisa descobrir quem é o usuário autenticado — hoje só guarda o
JWT, sem nenhum dado de perfil.

## Status — implementado nos dois lados

- **Frontend:** `authApi.getCurrentUser()` (`src/auth/api.ts`) chama
  `GET /api/me` e guarda o nome em `currentUserName`
  (`src/auth/useAuth.ts`), usado pelo menu (`AppShell.vue`). A chamada é
  feita após login, cadastro e ao restaurar a sessão. No cadastro, o nome
  digitado é usado como valor otimista imediato, antes da resposta do
  endpoint.
- Se a chamada falhar (ex.: backend fora do ar), o erro é tratado
  silenciosamente e o menu mostra "Minha conta" como placeholder — esse
  fallback continua valendo mesmo com o endpoint implementado.
- **Backend:** endpoint solicitado em 2026-11-21, confirmado como
  implementado.
- Não testado ponta a ponta contra o backend real ainda — só validado com
  lint/tipos e testes unitários (`tests/unit/auth-api.spec.ts`,
  `tests/unit/useAuth.spec.ts`).

```
GET /api/me
Authorization: Bearer <token>

200:
{
  "id": "uuid-do-usuario",
  "name": "Nome do Usuário",
  "email": "usuario@email.com"
}
```

Autenticado apenas (401 se o token for inválido/ausente); qualquer usuário
logado pode consultar os próprios dados, sem papel específico exigido.

## Fora de escopo nesta entrega

- Edição do próprio perfil (nome, e-mail, foto).
- Dados de perfil de outros usuários — isso é o que já existe em
  "Jogadores da pelada"/"Ficha do jogador", que é por pelada, não a conta
  global.
