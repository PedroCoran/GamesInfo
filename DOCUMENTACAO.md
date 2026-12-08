# Documentacao do GamesInfo - Versao 2.0.0

## Visao Geral

O GamesInfo e uma aplicacao web para gerenciamento de biblioteca de jogos pessoais. A versao 2.0.0 introduz uma reformulacao completa da interface, remocao do sistema de contas e implementacao de uma nova barra de pesquisa global integrada a multiplas fontes de dados externas.

## Alteracoes na Versao 2.0.0

### Removido

- Sistema completo de cadastro e login de usuarios
- Rotas de autenticacao (`/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`)
- Middleware de autenticacao nas rotas da API
- Botões "Sign in" e "Sign up" da aba Menu
- Modal de autenticacao
- Identificacao de usuario no canto superior direito ("Ola, Visitante")
- Campo "Nome de Exibicao" da aba Configuracoes
- Aba "Adicionar Jogos" (substituída por pesquisa global integrada)
- Quatro imagens decorativas antigas da aba Menu (corrompidas)
- Indicador "0 jogos" da aba Biblioteca

### Adicionado

- Barra de pesquisa global integrada na area principal
- Integracao com Wikidata (fonte principal de busca)
- Integracao com IGDB API (fonte secundaria)
- Integracao com Steam Web API / Steam Store (fonte complementar)
- Debounce de 300ms na pesquisa
- Cancelamento de requisicoes pendentes
- Cache de resultados de pesquisa
- Deduplicacao de resultados entre fontes
- Quatro icones decorativos estilo Flaticon na aba Menu
- Mensagem de biblioteca vazia centralizada abaixo do título
- Tema aplicado em cor Azul Bege (#8FA6B8)

### Modificado

- Biblioteca funciona sem autenticacao (usuario anonimo padrao)
- Todas as rotas da API funcionam sem sessao de usuario
- Tema salvo em localStorage (sem dependencia de banco de dados)
- Pesquisa de jogos adiciona diretamente à biblioteca

## Arquitetura

### Backend (Flask + SQLite)

- `app.py`: Factory da aplicacao Flask, rotas de paginas
- `backend/database.py`: Gerenciamento do banco SQLite, tabelas e migracoes
- `backend/api/games.py`: API de pesquisa e informacoes de jogos
- `backend/api/library.py`: API da biblioteca (CRUD de jogos)
- `backend/api/achievements.py`: API de conquistas por jogo
- `backend/api/bosses.py`: API de chefes por jogo
- `backend/api/progress.py`: API de progresso, notas e backup
- `backend/services/search_service.py`: Servico de pesquisa global (Wikidata, IGDB, Steam)
- `backend/services/info_service.py`: Servico de informacoes detalhadas

### Frontend (HTML/CSS/JS)

- `frontend/templates/index.html`: Pagina unica (SPA) com visualizacao de abas
- `frontend/static/css/main.css`: Estilos com 3 temas (Preto, Branco, Marrom)
- `frontend/static/css/components.css`: Estilos de componentes (toasts, skeleton)
- `frontend/static/js/api.js`: Camada de API com funcoes auxiliares
- `frontend/static/js/search.js`: Busca inteligente com debounce e navegacao por teclado
- `frontend/static/js/library.js`: Gerenciamento da biblioteca (listagem, adicao, remocao)
- `frontend/static/js/main.js`: Controlador principal (navegacao, tema)

## Banco de Dados

### Tabela: games (biblioteca pessoal)

| Coluna | Tipo | Descricao |
|--------|------|-----------|
| id | INTEGER PK | Identificador do jogo |
| user_id | INTEGER | ID do usuario anonimo (padrao: 1) |
| external_id | TEXT | ID externo da fonte de dados |
| slug | TEXT | Nome amigavel para URL |
| name | TEXT | Nome do jogo |
| description | TEXT | Descricao do jogo |
| release_date | TEXT | Data de lancamento |
| developer | TEXT | Desenvolvedora |
| publisher | TEXT | Publicadora |
| genre | TEXT | Genero |
| platforms | TEXT (JSON) | Plataformas |
| franchise | TEXT | Franquia/serie |
| cover_url | TEXT | URL da capa |
| source_info | TEXT (JSON) | Informacoes da fonte |
| created_at | TEXT | Data de criacao |

## API Endpoints

### Pesquisa
- `GET /api/search?q=<termo>&limit=<n>` - Pesquisa jogos globais

### Biblioteca
- `GET /api/library` - Lista jogos da biblioteca
- `POST /api/library` - Adiciona jogo à biblioteca
- `DELETE /api/library/<id>` - Remove jogo da biblioteca

### Conquistas
- `GET /api/games/<id>/achievements` - Lista conquistas
- `POST /api/games/<id>/achievements` - Adiciona conquista
- `PUT /api/achievements/<id>` - Alterna estado da conquista
- `DELETE /api/achievements/<id>` - Exclui conquista

### Chefes
- `GET /api/games/<id>/bosses` - Lista chefes
- `POST /api/games/<id>/bosses` - Adiciona chefe
- `PUT /api/bosses/<id>` - Alterna estado do chefe
- `DELETE /api/bosses/<id>` - Exclui chefe

### Progresso
- `GET /api/games/<id>/progress` - Calcula progresso de conclusao
- `POST /api/games/<id>/notes` - Salva anotacoes
- `POST /api/backup` - Cria backup do banco

## Integracao com APIs Externas

### Wikidata
- URL: `https://www.wikidata.org/w/api.php`
- Metodo: `wbsearchentities` para busca de entidades
- Nao requer chave de API
- Usada como fonte principal de busca por nome

### IGDB
- URL: `https://api.igdb.com/v4/games`
- Autenticacao: OAuth2 via Twitch (Client ID + Client Secret)
- Credenciais armazenadas em variaveis de ambiente (nunca no frontend)
- Usada como fonte secundaria para informacoes detalhadas

### Steam
- URL: `https://store.steampowered.com/api/storesearch/`
- Metodo: Busca por termo + `appdetails` para detalhes
- Requer Steam API Key (opcional)
- Usada como fonte complementar

## Limitações Conhecidas

1. Sem chaves de API configuradas, apenas o banco local e Wikidata funcionam
2. A Steam Store search nao tem API publica oficialmente documentada para todos os endpoints
3. Nao ha integracao oficial com HowLongToBeat (duracao nao disponível)
4. O banco de dados e SQLite local (nao e adequado para uso multiplos usuarios simultaneos)
