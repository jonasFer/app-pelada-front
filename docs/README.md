# Documentação do frontend

O Gira Pelada usa Vue 3, Ionic Vue e TypeScript. O mesmo frontend foi preparado para web/PWA e, futuramente, Android e iOS por meio do Capacitor.

## Índice

- [Execução local](execucao-local.md): instalação, servidor e verificações.
- [Arquitetura](arquitetura.md): estrutura, navegação e limites entre front e API.
- [Telas e estado atual](telas.md): o que já existe e o que é demonstração.
- [Integrações pendentes](integracoes.md): autenticação, dados da pelada e mobile.
- [Cadastro de jogadores](cadastro-jogadores.md): fluxo aprovado, vínculo com conta e presença.
- [Agenda da pelada](agenda-pelada.md): dia da semana, horário e local — implementado.
- [Configurações da pelada](configuracoes-pelada.md): editar nome e futuras configurações — frontend implementado, backend pendente.
- [Rodada da semana](rodada-semana.md): presença e sorteio de times — implementado (Fases 1, 2 e 3).
- [Perfil do usuário logado](perfil-usuario.md): nome no menu + sair — implementado.
- [Link direto de convite](convite-link-direto.md): deep link que entra na pelada automaticamente, com redirect de login/cadastro — especificação, ainda não implementado.

## Escopo planejado

Cadastro de peladas e jogadores, perfis dentro de cada pelada, agenda, presença, sorteio balanceado de times, histórico de partidas e financeiro. A integração com WhatsApp está fora da primeira entrega.

Estas páginas descrevem o estado atual do frontend. Atualize-as quando contratos de API e regras de negócio forem definidos.
