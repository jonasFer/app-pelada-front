# Integrações pendentes

## Autenticação

O backend Symfony tem as bibliotecas de JWT instaladas, mas ainda faltam usuário, endpoints de cadastro/login, emissão e renovação de tokens. A tela de login não envia credenciais para a API.

Para “Continuar com Google”, será necessário configurar um Client ID OAuth, tratar o retorno do provedor e validar a identidade no backend antes de emitir o JWT da aplicação. O botão atual apenas informa que essa integração está pendente.

Em Android/iOS, tokens persistidos deverão usar armazenamento seguro nativo. Não salvar JWT em `localStorage` ou `sessionStorage`.

## Dados da Home

Definir contratos da API para listar as peladas do usuário, consultar próxima e última rodada, confirmar presença, obter avisos e consultar situação financeira. Substituir `src/home/mock.ts` por chamadas à API somente após esses contratos estarem definidos.

## Mobile

Definir o identificador definitivo do app, gerar projetos Android/iOS com Capacitor e testar autenticação, navegação e acesso à API em dispositivos. O fluxo Google no mobile exigirá configuração específica das plataformas.
