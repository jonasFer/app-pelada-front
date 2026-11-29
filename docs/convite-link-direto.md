# Convite por link — implementado na web/PWA

## Compartilhamento

O botão de compartilhamento em Peladas envia uma mensagem com o nome da pelada,
o link `<origem-do-app>/convite/<codigo>` e o código para entrada manual. A
origem padrão é a do frontend aberto no navegador. Em um ambiente publicado,
configure `VITE_PUBLIC_APP_URL` com a URL pública do frontend.
O servidor web precisa encaminhar acessos diretos a `/convite/:code` para
`index.html`, como nas demais rotas do Vue Router.

## Fluxo

1. `GET /api/convites/{code}` é público e retorna `id` e `name` da pelada, ou
   `404` se o código não existir. Abrir o link não cria vínculo.
2. `/convite/:code` mostra o nome e o botão **Entrar na pelada**.
3. Se não houver sessão, o clique leva a `/login?redirect=/convite/:code`.
   Depois de login ou cadastro, o usuário volta ao convite. Só caminhos
   internos de convite são aceitos como redirecionamento.
4. Com sessão, o clique chama `POST /api/peladas/join`:
   - `joined`: abre a página da pelada;
   - `candidates_found`: mostra cadastros possíveis e permite solicitar
     vínculo. O administrador precisa aprovar;
   - já é membro ativo: abre a pelada; vínculo inativo: orienta procurar o
     administrador;
   - código inválido: mostra erro sem bloquear a sessão.
5. O campo de código manual na lista de Peladas continua disponível.

## Próxima etapa mobile

O link aponta para a web/PWA. Abrir diretamente o app instalado exigirá
Universal Links/App Links, domínio público e configuração do Capacitor.
