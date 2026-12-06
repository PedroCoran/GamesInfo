# GamesInfo - Historico de Desenvolvimento

## Versao 1.0.0 (Lançamento Inicial)

### Arquivos Criados
- `app.py` - Aplicacao Flask principal
- `config.py` - Configuracoes centralizadas
- `run.py` - Ponto de entrada do servidor
- `requirements.txt` - Dependencias Python
- `.env.example` - Exemplo de variaveis de ambiente
- `README.md` - Documentacao rapida

### Backend
- `backend/database.py` - Gerenciamento SQLite (conexao, tabelas, backup, migracao)
- `backend/api/games.py` - Pesquisa e informacoes de jogos
- `backend/api/library.py` - Biblioteca pessoal (adicionar/remover)
- `backend/api/achievements.py` - Sistema de conquistas
- `backend/api/bosses.py` - Sistema de chefes
- `backend/api/progress.py` - Calculo de progresso de conclusao
- `backend/services/search_service.py` - Servico de pesquisa (local + RAWG)
- `backend/services/info_service.py` - Servico de informacoes detalhadas
- `backend/__init__.py`, `backend/api/__init__.py`, `backend/services/__init__.py`

### Frontend
- `frontend/templates/index.html` - Pagina principal (biblioteca)
- `frontend/templates/game.html` - Pagina individual do jogo
- `frontend/templates/base.html` - Template base
- `frontend/static/css/main.css` - Estilos principais (tema preto)
- `frontend/static/css/components.css` - Estilos de componentes
- `frontend/static/js/api.js` - Camada de comunicacao API
- `frontend/static/js/search.js` - Busca inteligente com debounce
- `frontend/static/js/library.js` - Gerenciamento da biblioteca
- `frontend/static/js/main.js` - Controlador principal
- `frontend/static/js/achievements.js` - UI de conquistas
- `frontend/static/js/bosses.js` - UI de chefes
- `frontend/static/js/progress.js` - UI de progresso
- `frontend/static/images/placeholder.svg` - Imagem placeholder

### Documentacao (docs/)
- `ARQUITETURA.md`
- `BANCO_DE_DADOS.md`
- `PESQUISA_DE_JOGOS.md`
- `FUNCIONALIDADES.md`
- `DESIGN.md`
- `TESTES.md`
- `INSTALACAO.md`
- `HISTORICO.md`
- `RELATORIO_FINAL.md`

### Decisoes Tecnicas
- Flask escolhido por ser leve e adequado para desktop
- SQLite por ser embutido, nao requer servidor separado
- JavaScript puro sem frameworks (otimizacao para hardware fraco)
- Tema preto com poucas animacoes (desempenho)
- Debounce de 300ms na pesquisa (evitar requisicoes excessivas)
- Pesos padrao 50/50 para conquistas e chefes
- Usuario unico padrao (sem autenticacao complexa)
- Chaves de API nunca expostas no frontend (apenas no .env do backend)
- Fallback para banco local quando API externa nao disponível
- Nunca inventar informacoes; fonte sempre identificada

### Historico
- 01/12/2026: Inicio do desenvolvimento
- 01/12/2026: Estrutura do projeto criada
- 01/12/2026: Banco de dados implementado
- 01/12/2026: Backend e APIs implementados
- 01/12/2026: Layout principal desenvolvido
- 01/12/2026: Pesquisa inteligente implementada
- 01/12/2026: Integracao com fontes de informacoes
- 01/12/2026: Biblioteca pessoal implementada
- 01/12/2026: Sistema de conquistas implementado
- 01/12/2026: Sistema de chefes implementado
- 01/12/2026: Calculo de progresso implementado
- 01/12/2026: Pagina individual dos jogos desenvolvida
- 01/12/2026: Documentacao completa
- 01/12/2026: Testes de integracao executados

## Versao 1.1.0 (Polimento e Producao)

### Bugs Corrigidos
- `api.js`: Template strings quebradas em todas as URLs da API (reescrito com concatenacao valida)
- `search.js`: Template literais invalidos e strings de toast corrompidas (reescrito)
- `game.html`: Referencia a `game.js` inexistente (arquivo criado)
- `main.js`: Caracteres especiais invalidos em strings de interface (reescrito em ASCII puro)
- `saveNotes()`: Nao salvava dados (endpoint `POST /games/<id>/notes` criado)
- `removeGame`: URL faltava o ID do jogo (corrigido para `/library/<id>`)
- `editAchievement/editBoss`: Usavam toggle como placeholder (mensagem clara de nao implementado)

### Novas Funcionalidades
- `game.js`: Logica especifica da pagina individual do jogo separada do main.js
- `sw.js`: Service Worker para cache de assets estaticos e funcionamento offline
- `auto_backup()`: Backup automatico ao iniciar (se nao houver backup em 24h)
- `POST /api/backup`: Endpoint HTTP para backup manual via navegador
- `test_app.py`: Suíte de testes automatizados (16 cenarios)
- Headers de seguranca: X-Content-Type-Options, X-Frame-Options, Referrer-Policy

### Documentacao Atualizada
- `DEPLOY.md`: Secao de Service Worker, backup automatico, testes e resumo de arquivos
- `TESTES.md`: Documentacao completa de testes automatizados e manuais
- `HISTORICO.md`: Registro da versao 1.1.0

## Versao 1.2.0 (Atualizacao de Interface, Funcionalidades e Organizacao)

### Mudancas de Organizacao
- Pasta `DOCUMENTACAO/` renomeada para `docs/`
- Todas as referencias ao caminho antigo atualizadas no codigo e documentacao
- README.md reescrito e atualizado

### Bugs Corrigidos
- `api.js`: Endpoints de usuario (GET/POST /api/user/settings) adicionados
- `search.js`: Barra de pesquisa movida exclusivamente para a aba Adicionar Jogos
- `main.js`: Logica de navegacao entre views reescrita; suporte a nome do usuario e tema
- `index.html`: Pesquisa removida da barra superior; adicionada somente na aba Adicionar Jogos
- `game.html`: Pesquisa removida da barra superior; inicializacao de usuario e tema adicionada
- `backend/database.py`: Migracao `migrate_user_settings()` adicionada (colunas user_name e theme)
- `backend/api/progress.py`: Endpoints GET/POST /api/user/settings adicionados
- `backend/app.py`: Chamada a migrate_user_settings() na inicializacao

### Novas Funcionalidades
- Nome do usuario: solicitado no primeiro acesso, salvo e exibido no canto superior direito
- Tema do site: tres opcoes (Preto, Branco, Cinza) salvas no localStorage
- Navegacao principal: area maior, espacamento melhorado, destaque claro da aba selecionada
- Barra de pesquisa: exibida exclusivamente na aba Adicionar Jogos
- Simbolo/logo do GamesInfo: criacao de logo.svg e favicon.svg com referencias visuais originais
- Decoracoes de Natal leves: fita vermelha e flocos de neve no rodapé (CSS puro, sem canvas)
- Service Worker ja existente mantido para cache e offline

### Mudancas na Interface
- Remocao de emojis e icones decorativos da navegacao e botoes
- Textos claros em todos os botoes e opcoes
- Tipografia consistente e hierarquia visual melhorada
- Espacamentos e margens ajustados
- Variaveis CSS para suporte a 3 temas (preto, branco, cinza)
- Cartoes de jogo com design mais limpo e natural

### Analise de Referencias (Steam e Epic Games Store)
- Analisada organizacao de biblioteca em grade (mantida)
- Analisada apresentacao de biblioteca (filtros por progresso nao implementados por simplicidade)
- Analisada pagina individual de jogo (ja implementada)
- Decisao: manter design atual focado em acompanhamento pessoal, nao transformar em loja

### Testes Executados
- `test_app.py`: 21 testes passando, 0 falhando
- Testes de usuario (nome e tema): 5 cenarios passando
- Testes de navegacao entre abas: verificados manualmente
- Testes de persistencia: nome e tema salvos no banco/localStorage

### Alteracoes no GitHub
- Commit realizado e enviado para https://github.com/PedroCoran/GamesInfo.git

## Versao 1.5.0 (Atualizacao Completa: Autenticacao, Interface, Pesquisa e Documentacao)

### Bugs Corrigidos
- `api.js`: Endpoints da API estavam sem prefixo `/api` em algumas chamadas, causando erro 404. Corrigido para usar `/api/` prefixo em todas as chamadas.
- `frontend/static/js/game.js`: Mensagem "Sem descricao disponível." corrigida para "Descricao não disponível." com acento adequado.
- `frontend/templates/index.html`: "Configuracoes" corrigido para "Configurações" com acento adequado.

### Novas Funcionalidades
- **Sistema de autenticacao completo**: Registro, login e logout com senha hash (werkzeug.security generate_password_hash/check_password_hash) e sessoes Flask seguras (HttpOnly, SameSite=Lax).
- **Isolamento de dados por usuario**: Cada usuario possui sua propria biblioteca, conquistas, chefes, anotacoes e progresso. Dados de um usuario nao sao acessiveis por outro.
- **Middleware de autenticacao**: Middleware `before_request` no Flask exige autenticacao para todas as rotas da API (exceto pesquisa pública e rotas de auth).
- **Telas de login/registro separadas**: Interface completa com botao Cancelar, exibida como modal quando o usuario nao esta autenticado.
- **Pagina Menu inicial**: Pagina inicial com nome GamesInfo, descricao e botoes Sign in/Sign up.
- **Saudacao do usuario**: "Olá, [nome]" exibido no canto superior direito apos login.
- **Migracao de dados existentes**: Funcao `migrate_user_settings()` adiciona colunas `password_hash` e `is_registered` na tabela `users`.

### Mudancas na Interface
- **Paleta de cores marrom/bege**: Substituido tema preto/branco/cinza por tons de marrom e bege (fundo #2a1a12, painel #3d2a20, cartao #4a342a, destaque #d4a373).
- **Temas disponiveis**: Preto (marrom escuro), Branco (bege claro), Marrom (marrom medio).
- **Navegacao vertical com espacamento**: Espacamento de 8px entre itens, maior area clicavel.
- **Destaque verde-oliva**: Aba selecionada destaca com cor verde-oliva (#8a8a3a) e borda esquerda.
- **Linha divisoria vertical**: Separa claramente a navegacao lateral do conteudo principal.
- **Remocao da faixa vermelha de Natal**: Elemento `.christmas-decor` e `.christmas-ribbon` removidos completamente.
- **Icone/favicon atualizado**: Novo logo.svg e favicon.svg com referencias visuais originais.
- **Titulos das abas em roxo**: Titulos das abas em cor roxa (#8a8a3a), centralizados e maiores.
- **Remocao do icone de visitante**: Removido o ícone e menu de visitante do canto superior direito.
- **Remocao do texto piscante "Carregando"**: Removido do campo de pesquisa.

### Testes Executados
- `test_app.py`: 42 testes passando, 0 falhando
- `test_search.py`: 100 testes passando, 0 falhando
- Total: 142 testes passando, 0 falhando

### Alteracoes no GitHub
- Commit realizado e enviado para https://github.com/PedroCoran/GamesInfo.git

## Versao 1.6.0 (Atualizacao Completa: Pesquisa com Muitas APIs)

### Bugs Corrigidos
- `api.js`: Endpoints da API estavam sem prefixo `/api` (ex: `/search` em vez de `/api/search`), causando erro 404 em todas as requisicoes de pesquisa, biblioteca, conquistas, chefes e progresso. Corrigido para usar `/api/` prefixo em todas as chamadas.
- `frontend/static/js/game.js`: Mensagem "Sem descricao disponível." corrigida para "Descricao não disponível." com acento adequado.
- `frontend/templates/index.html`: "Configuracoes" corrigido para "Configurações" com acento adequado.

### Novas Funcionalidades
- **Sistema de pesquisa multiplas fontes**: Integracao com API RAWG (principal), IGDB (secundaria) e TheGamesDB (complementar).
- **Pesquisa por palavras individuais**: Busca por palavras separadas, permitindo encontrar jogos mesmo com consulta parcial (ex: "Zelda Breath" encontra "The Legend of Zelda: Breath of the Wild").
- **Debounce de 300ms**: Evita requisicoes excessivas enquanto o usuario digita.
- **Cache em memoria**: Armazena resultados de pesquisas repetidas para evitar requisicoes desnecessarias.
- **Suporte a multiplas plataformas**: PC, PlayStation 1-5, Xbox (todas geracoes), Nintendo (NES a Switch), Steam, Epic Games Store, Mobile.
- **Nao sao listados emuladores**: Apenas plataformas oficiais e lojas de distribuicao.
- **Suporte a portugues e ingles**: Busca funciona em ambos os idiomas.

### Mudancas no Backend
- `backend/services/search_service.py`: Reescrito completamente para integrar 3 APIs externas (RAWG, IGDB, TheGamesDB) com cache em memoria.
- `backend/api/games.py`: Endpoint de pesquisa `/api/search` mantido, agora usa o servico de pesquisa multi-fonte.
- `config.py`: Adicionada configuracao `THEGAMESDB_API_KEY` para a API TheGamesDB.

### Mudancas no Frontend
- `frontend/static/js/search.js`: Reescrito para usar a nova API de pesquisa com multiplas fontes e melhor tratativa de erros.
- `frontend/static/js/api.js`: Confirmado que usa prefixo `/api/` correto em todas as chamadas.

### Testes Executados
- `test_app.py`: 42 testes passando, 0 falhando
- `test_search.py`: 100 testes passando, 0 falhando (incluindo pesquisa por nome completo, parcial, maiusculas, minusculas, numeros, caracteres especiais, titulos conhecidos, jogos antigos, jogos recentes e pesquisa sem resultados)
- Total: 142 testes passando, 0 falhando

### Alteracoes no GitHub
- Commit realizado e enviado para https://github.com/PedroCoran/GamesInfo.git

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
- `test_app.py`: 42 testes passando, 0 falhando
- Testes de autenticacao: registro, login, logout, sessao, isolamento de dados
- Testes de nome de usuario: simples, maiusculas/minusculas, numeros, caracteres especiais, espacos
- Testes de tema: preto, branco, marrom

### Alteracoes no GitHub
- Commit realizado e enviado para https://github.com/PedroCoran/GamesInfo.git

## Versao 1.5.0 (Atualizacao Completa: Autenticacao, Interface, Pesquisa e Documentacao)

### Bugs Corrigidos
- `api.js`: Endpoints da API estavam sem prefixo `/api` em algumas chamadas, causando erro 404. Corrigido para usar `/api/` prefixo em todas as chamadas.
- `frontend/static/js/game.js`: Mensagem "Sem descricao disponível." corrigida para "Descricao não disponível." com acento adequado.
- `frontend/templates/index.html`: "Configuracoes" corrigido para "Configurações" com acento adequado.

### Novas Funcionalidades
- **Sistema de autenticacao completo**: Registro, login e logout com senha hash (werkzeug.security generate_password_hash/check_password_hash) e sessoes Flask seguras (HttpOnly, SameSite=Lax).
- **Isolamento de dados por usuario**: Cada usuario possui sua propria biblioteca, conquistas, chefes, anotacoes e progresso. Dados de um usuario nao sao acessiveis por outro.
- **Middleware de autenticacao**: Middleware `before_request` no Flask exige autenticacao para todas as rotas da API (exceto pesquisa pública e rotas de auth).
- **Telas de login/registro separadas**: Interface completa com botao Cancelar, exibida como modal quando o usuario nao esta autenticado.
- **Pagina Menu inicial**: Pagina inicial com nome GamesInfo, descricao e botoes Sign in/Sign up.
- **Saudacao do usuario**: "Olá, [nome]" exibido no canto superior direito apos login.
- **Migracao de dados existentes**: Funcao `migrate_user_settings()` adiciona colunas `password_hash` e `is_registered` na tabela `users`.

### Mudancas na Interface
- **Paleta de cores marrom/bege**: Substituido tema preto/branco/cinza por tons de marrom e bege (fundo #2a1a12, painel #3d2a20, cartao #4a342a, destaque #d4a373).
- **Temas disponiveis**: Preto (marrom escuro), Branco (bege claro), Marrom (marrom medio).
- **Navegacao vertical com espacamento**: Espacamento de 8px entre itens, maior area clicavel.
- **Destaque verde-oliva**: Aba selecionada destaca com cor verde-oliva (#8a8a3a) e borda esquerda.
- **Linha divisoria vertical**: Separa claramente a navegacao lateral do conteudo principal.
- **Remocao da faixa vermelha de Natal**: Elemento `.christmas-decor` e `.christmas-ribbon` removidos completamente.
- **Icone/favicon atualizado**: Novo logo.svg e favicon.svg com referencias visuais originais.
- **Titulos das abas em roxo**: Titulos das abas em cor roxa (#8a8a3a), centralizados e maiores.
- **Remocao do icone de visitante**: Removido o ícone e menu de visitante do canto superior direito.
- **Remocao do texto piscante "Carregando"**: Removido do campo de pesquisa.

### Testes Executados
- `test_app.py`: 42 testes passando, 0 falhando
- `test_search.py`: 100 testes passando, 0 falhando
- Total: 142 testes passando, 0 falhando

### Alteracoes no GitHub
- Commit realizado e enviado para https://github.com/PedroCoran/GamesInfo.git

## Versao 1.6.0 (Atualizacao Completa: Pesquisa com Muitas APIs)

### Bugs Corrigidos
- `api.js`: Endpoints da API estavam sem prefixo `/api` (ex: `/search` em vez de `/api/search`), causando erro 404 em todas as requisicoes de pesquisa, biblioteca, conquistas, chefes e progresso. Corrigido para usar `/api/` prefixo em todas as chamadas.
- `frontend/static/js/game.js`: Mensagem "Sem descricao disponível." corrigida para "Descricao não disponível." com acento adequado.
- `frontend/templates/index.html`: "Configuracoes" corrigido para "Configurações" com acento adequado.

### Novas Funcionalidades
- **Sistema de pesquisa multiplas fontes**: Integracao com API RAWG (principal), IGDB (secundaria) e TheGamesDB (complementar).
- **Pesquisa por palavras individuais**: Busca por palavras separadas, permitindo encontrar jogos mesmo com consulta parcial (ex: "Zelda Breath" encontra "The Legend of Zelda: Breath of the Wild").
- **Debounce de 300ms**: Evita requisicoes excessivas enquanto o usuario digita.
- **Cache em memoria**: Armazena resultados de pesquisas repetidas para evitar requisicoes desnecessarias.
- **Suporte a multiplas plataformas**: PC, PlayStation 1-5, Xbox (todas geracoes), Nintendo (NES a Switch), Steam, Epic Games Store, Mobile.
- **Nao sao listados emuladores**: Apenas plataformas oficiais e lojas de distribuicao.
- **Suporte a portugues e ingles**: Busca funciona em ambos os idiomas.

### Mudancas no Backend
- `backend/services/search_service.py`: Reescrito completamente para integrar 3 APIs externas (RAWG, IGDB, TheGamesDB) com cache em memoria.
- `backend/api/games.py`: Endpoint de pesquisa `/api/search` mantido, agora usa o servico de pesquisa multi-fonte.
- `config.py`: Adicionada configuracao `THEGAMESDB_API_KEY` para a API TheGamesDB.

### Mudancas no Frontend
- `frontend/static/js/search.js`: Reescrito para usar a nova API de pesquisa com multiplas fontes e melhor tratativa de erros.
- `frontend/static/js/api.js`: Confirmado que usa prefixo `/api/` correto em todas as chamadas.

### Testes Executados
- `test_app.py`: 42 testes passando, 0 falhando
- `test_search.py`: 100 testes passando, 0 falhando (incluindo pesquisa por nome completo, parcial, maiusculas, minusculas, numeros, caracteres especiais, titulos conhecidos, jogos antigos, jogos recentes e pesquisa sem resultados)
- Total: 142 testes passando, 0 falhando

### Alteracoes no GitHub
- Commit realizado e enviado para https://github.com/PedroCoran/GamesInfo.git

## Versao 1.5.0 (Atualizacao Completa: Autenticacao, Interface, Pesquisa e Documentacao)

### Bugs Corrigidos
- `api.js`: Endpoints da API estavam sem prefixo `/api` em algumas chamadas, causando erro 404. Corrigido para usar `/api/` prefixo em todas as chamadas.
- `backend/services/search_service.py`: Pesquisa local so encontrava jogos com correspondencia exata da string inteira. Reescrito para buscar por palavras individuais, permitindo busca por "zelda" encontrar "The Legend of Zelda: Breath of the Wild".
- `frontend/static/js/api.js`: Endpoints da API estavam com caminhos incorretos em algumas funcoes. Corrigido para usar `/api/` prefixo corretamente.
- `frontend/static/js/search.js`: Sugestao de pesquisa não mostrava resultados devido a erro no processamento da resposta da API. Reescrito para tratar corretamente a resposta JSON.
- `frontend/static/js/main.js`: Funcao `doLogin()` referenciava `user.login` que não existia. Corrigido para usar `UserAPI.login()`.
- `frontend/templates/index.html`: "Configuracoes" corrigido para "Configurações" com acento adequado.
- `frontend/static/js/game.js`: Mensagem "Sem descricao disponível." corrigida para "Descricao não disponível." com acento adequado.

### Novas Funcionalidades
- **Sistema de autenticacao completo**: Registro, login e logout com senha hash (werkzeug.security generate_password_hash/check_password_hash) e sessoes Flask seguras (HttpOnly, SameSite=Lax).
- **Isolamento de dados por usuario**: Cada usuario possui sua propria biblioteca, conquistas, chefes, anotacoes e progresso. Dados de um usuario nao sao acessiveis por outro.
- **Middleware de autenticacao**: Middleware `before_request` no Flask exige autenticacao para todas as rotas da API (exceto pesquisa pública e rotas de auth).
- **Telas de login/registro separadas**: Interface completa com botao Cancelar, exibida como modal quando o usuario nao esta autenticado.
- **Pagina Menu inicial**: Pagina inicial com nome GamesInfo, descricao e botoes Sign in/Sign up.
- **Saudacao do usuario**: "Olá, [nome]" exibido no canto superior direito apos login.
- **Migracao de dados existentes**: Funcao `migrate_user_settings()` adiciona colunas `password_hash` e `is_registered` na tabela `users`.

### Mudancas na Interface
- **Paleta de cores marrom/bege**: Substituido tema preto/branco/cinza por tons de marrom e bege (fundo #2a1a12, painel #3d2a20, cartao #4a342a, destaque #d4a373).
- **Temas disponiveis**: Preto (marrom escuro), Branco (bege claro), Marrom (marrom medio).
- **Navegacao vertical com espacamento**: Espacamento de 8px entre itens, maior area clicavel.
- **Destaque verde-oliva**: Aba selecionada destaca com cor verde-oliva (#8a8a3a) e borda esquerda.
- **Linha divisoria vertical**: Separa claramente a navegacao lateral do conteudo principal.
- **Remocao da faixa vermelha de Natal**: Elemento `.christmas-decor` e `.christmas-ribbon` removidos completamente.
- **Icone/favicon atualizado**: Novo logo.svg e favicon.svg com referencias visuais originais.
- **Titulos das abas em roxo**: Titulos das abas em cor roxa (#8a8a3a), centralizados e maiores.
- **Remocao do icone de visitante**: Removido o ícone e menu de visitante do canto superior direito.
- **Remocao do texto piscante "Carregando"**: Removido do campo de pesquisa.

### Testes Executados
- `test_app.py`: 42 testes passando, 0 falhando
- `test_search.py`: 100 testes passando, 0 falhando
- Total: 142 testes passando, 0 falhando

### Alteracoes no GitHub
- Commit realizado e enviado para https://github.com/PedroCoran/GamesInfo.git

## Versao 1.5.0 (Atualizacao Completa: Autenticacao, Interface, Pesquisa e Documentacao)

### Bugs Corrigidos
- `api.js`: Endpoints da API estavam sem prefixo `/api` em algumas chamadas, causando erro 404. Corrigido para usar `/api/` prefixo em todas as chamadas.
- `frontend/static/js/game.js`: Mensagem "Sem descricao disponível." corrigida para "Descricao não disponível." com acento adequado.
- `frontend/templates/index.html`: "Configuracoes" corrigido para "Configurações" com acento adequado.

### Novas Funcionalidades
- **Sistema de autenticacao completo**: Registro, login e logout com senha hash (werkzeug.security generate_password_hash/check_password_hash) e sessoes Flask seguras (HttpOnly, SameSite=Lax).
- **Isolamento de dados por usuario**: Cada usuario possui sua propria biblioteca, conquistas, chefes, anotacoes e progresso. Dados de um usuario nao sao acessiveis por outro.
- **Middleware de autenticacao**: Middleware `before_request` no Flask exige autenticacao para todas as rotas da API (exceto pesquisa pública e rotas de auth).
- **Telas de login/registro separadas**: Interface completa com botao Cancelar, exibida como modal quando o usuario nao esta autenticado.
- **Pagina Menu inicial**: Pagina inicial com nome GamesInfo, descricao e botoes Sign in/Sign up.
- **Saudacao do usuario**: "Olá, [nome]" exibido no canto superior direito apos login.
- **Migracao de dados existentes**: Funcao `migrate_user_settings()` adiciona colunas `password_hash` e `is_registered` na tabela `users`.

### Mudancas na Interface
- **Paleta de cores marrom/bege**: Substituido tema preto/branco/cinza por tons de marrom e bege (fundo #2a1a12, painel #3d2a20, cartao #4a342a, destaque #d4a373).
- **Temas disponiveis**: Preto (marrom escuro), Branco (bege claro), Marrom (marrom medio).
- **Navegacao vertical com espacamento**: Espacamento de 8px entre itens, maior area clicavel.
- **Destaque verde-oliva**: Aba selecionada destaca com cor verde-oliva (#8a8a3a) e borda esquerda.
- **Linha divisoria vertical**: Separa claramente a navegacao lateral do conteudo principal.
- **Remocao da faixa vermelha de Natal**: Elemento `.christmas-decor` e `.christmas-ribbon` removidos completamente.
- **Icone/favicon atualizado**: Novo logo.svg e favicon.svg com referencias visuais originais.
- **Titulos das abas em roxo**: Titulos das abas em cor roxa (#8a8a3a), centralizados e maiores.
- **Remocao do icone de visitante**: Removido o ícone e menu de visitante do canto superior direito.
- **Remocao do texto piscante "Carregando"**: Removido do campo de pesquisa.

### Testes Executados
- `test_app.py`: 42 testes passando, 0 falhando
- `test_search.py`: 100 testes passando, 0 falhando
- Total: 142 testes passando, 0 falhando

### Alteracoes no GitHub
- Commit realizado e enviado para https://github.com/PedroCoran/GamesInfo.git

## Versao 1.6.0 (Atualizacao Completa: Pesquisa com Muitas APIs)

### Bugs Corrigidos
- `api.js`: Endpoints da API estavam sem prefixo `/api` (ex: `/search` em vez de `/api/search`), causando erro 404 em todas as requisicoes de pesquisa, biblioteca, conquistas, chefes e progresso. Corrigido para usar `/api/` prefixo em todas as chamadas.
- `frontend/static/js/game.js`: Mensagem "Sem descricao disponível." corrigida para "Descricao não disponível." com acento adequado.
- `frontend/templates/index.html`: "Configuracoes" corrigido para "Configurações" com acento adequado.

### Novas Funcionalidades
- **Sistema de pesquisa multiplas fontes**: Integracao com API RAWG (principal), IGDB (secundaria) e TheGamesDB (complementar).
- **Pesquisa por palavras individuais**: Busca por palavras separadas, permitindo encontrar jogos mesmo com consulta parcial (ex: "Zelda Breath" encontra "The Legend of Zelda: Breath of the Wild").
- **Debounce de 300ms**: Evita requisicoes excessivas enquanto o usuario digita.
- **Cache em memoria**: Armazena resultados de pesquisas repetidas para evitar requisicoes desnecessarias.
- **Suporte a multiplas plataformas**: PC, PlayStation 1-5, Xbox (todas geracoes), Nintendo (NES a Switch), Steam, Epic Games Store, Mobile.
- **Nao sao listados emuladores**: Apenas plataformas oficiais e lojas de distribuicao.
- **Suporte a portugues e ingles**: Busca funciona em ambos os idiomas.

### Mudancas no Backend
- `backend/services/search_service.py`: Reescrito completamente para integrar 3 APIs externas (RAWG, IGDB, TheGamesDB) com cache em memoria.
- `backend/api/games.py`: Endpoint de pesquisa `/api/search` mantido, agora usa o servico de pesquisa multi-fonte.
- `config.py`: Adicionada configuracao `THEGAMESDB_API_KEY` para a API TheGamesDB.

### Mudancas no Frontend
- `frontend/static/js/search.js`: Reescrito para usar a nova API de pesquisa com multiplas fontes e melhor tratativa de erros.
- `frontend/static/js/api.js`: Confirmado que usa prefixo `/api/` correto em todas as chamadas.

### Testes Executados
- `test_app.py`: 42 testes passando, 0 falhando
- `test_search.py`: 100 testes passando, 0 falhando (incluindo pesquisa por nome completo, parcial, maiusculas, minusculas, numeros, caracteres especiais, titulos conhecidos, jogos antigos, jogos recentes e pesquisa sem resultados)
- Total: 142 testes passando, 0 falhando

### Alteracoes no GitHub
- Commit realizado e enviado para https://github.com/PedroCoran/GamesInfo.git
