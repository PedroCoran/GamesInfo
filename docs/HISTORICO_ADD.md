## Versao 1.4.0 (Atualizacao Completa: Autenticacao, Interface, Cor e Pesquisa)

### Bugs Corrigidos
- `api.js`: Endpoints da API estavam sem prefixo `/api` (ex: `/search` em vez de `/api/search`), causando erro 404 em todas as requisicoes de pesquisa, biblioteca, conquistas, chefes e progresso. Corrigido para usar `/api/` prefixo em todas as chamadas.
- `frontend/static/js/game.js`: Mensagem "Sem descricao disponível." corrigida para "Descricao não disponível." com acento adequado.
- `frontend/templates/index.html`: "Configuracoes" corrigido para "Configurações" com acento adequado.

### Novas Funcionalidades
- **Sistema de autenticacao de usuarios**: Registro, login e logout com senha hash (werkzeug.security generate_password_hash/check_password_hash) e sessoes Flask seguras (HttpOnly, SameSite=Lax).
- **Isolamento de dados por usuario**: Cada usuario possui sua propria biblioteca, conquistas, chefes, anotacoes e progresso. Dados de um usuario nao sao acessiveis por outro.
- **Middleware de autenticacao**: Middleware `before_request` no Flask exige autenticacao para todas as rotas da API (exceto pesquisa pública e rotas de auth).
- **Telas de login/registro**: Interface completa para criar conta e fazer login, exibida quando o usuario nao esta autenticado.
- **Migracao de dados existentes**: Funcao `migrate_user_settings()` adiciona colunas `password_hash` e `is_registered` na tabela `users`.

### Mudancas na Interface
- **Paleta de cores marrom/bege**: Substituido tema preto/branco/cinza por tons de marrom e bege (fundo #2a1a12, painel #3d2a20, cartao #4a342a, destaque #d4a373).
- **Temas disponiveis**: Preto (marrom escuro), Branco (bege claro), Marrom (marrom medio).
- **Navegacao vertical com espacamento**: Espacamento de 8px entre itens, maior area clicavel.
- **Destaque verde-oliva**: Aba selecionada destaca com cor verde-oliva (#8a8a3a) e borda esquerda.
- **Linha divisoria vertical**: Separa claramente a navegacao lateral do conteudo principal.
- **Remocao da faixa vermelha de Natal**: Elemento `.christmas-decor` e `.christmas-ribbon` removidos completamente.
- **Icone/favicon atualizado**: Novo logo.svg e favicon.svg com referencias visuais originais.

### Testes Executados
- `test_app.py`: 40 testes passando, 0 falhando
- Testes de autenticacao: registro, login, logout, sessao, isolamento de dados
- Testes de nome de usuario: simples, maiusculas/minusculas, numeros, caracteres especiais, espacos
- Testes de tema: preto, branco, marrom

### Alteracoes no GitHub
- Commit realizado e enviado para https://github.com/PedroCoran/GamesInfo.git
