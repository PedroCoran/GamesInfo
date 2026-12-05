# GamesInfo - Documentacao de Arquitetura

## 1. Estrutura do Sistema

O GamesInfo e uma aplicacao web desktop composta por:

- **Front-end:** HTML5, CSS3, JavaScript puro (sem frameworks pesados)
- **Back-end:** Python com Flask (micro-framework leve)
- **Banco de dados:** SQLite (arquivo local, sem servidor separado)
- **Comunicacao:** API REST via JSON entre front-end e back-end

## 2. Organizacao do Front-end

Localizado em `frontend/`:

- `templates/`: Templates HTML (index.html, game.html, base.html)
- `static/css/`: Estilos (main.css, components.css)
- `static/js/`: Logica cliente (api.js, search.js, library.js, main.js, achievements.js, bosses.js, progress.js)
- `static/images/`: Imagens e placeholders

Principais arquivos JS:
- `api.js`: Camada de comunicacao com a API REST
- `search.js`: Busca inteligente com debounce e navegacao por teclado
- `library.js`: Gerenciamento da biblioteca de jogos
- `main.js`: Controlador principal, navegacao entre views
- `achievements.js`: UI de conquistas
- `bosses.js`: UI de chefes
- `progress.js`: UI de progresso de conclusao

## 3. Organizacao do Back-end

Localizado em `backend/`:

- `app.py`: Fabrica da aplicacao Flask, registro de blueprints e rotas de paginas
- `config.py`: Configuracoes centralizadas (variaveis de ambiente, pesos, cache)
- `run.py`: Ponto de entrada do servidor
- `database.py`: Gerenciamento do SQLite (conexao, inicializacao, backup, migracao)
- `api/`: Blueprints da API REST (games, library, achievements, bosses, progress)
- `services/`: Servicos de negocio (search_service, info_service)
- `utils/`: Utilitarios (reservado para futuro)

## 4. Funcionamento da API

A API REST expõe endpoints sob o prefixo `/api`:

### Pesquisa
- `GET /api/search?q=<termo>` - Busca jogos com sugestões

### Biblioteca
- `GET /api/library` - Lista jogos da biblioteca
- `POST /api/library` - Adiciona jogo à biblioteca
- `DELETE /api/library/<id>` - Remove jogo da biblioteca

### Conquistas
- `GET /api/games/<id>/achievements` - Lista conquistas
- `POST /api/games/<id>/achievements` - Adiciona conquista
- `PUT /api/achievements/<id>` - Alterna estado de conclusão
- `DELETE /api/achievements/<id>` - Exclui conquista

### Chefes
- `GET /api/games/<id>/bosses` - Lista chefes
- `POST /api/games/<id>/bosses` - Adiciona chefe
- `PUT /api/bosses/<id>` - Alterna estado de derrota
- `DELETE /api/bosses/<id>` - Exclui chefe

### Progresso
- `GET /api/games/<id>/progress` - Calcula progresso de conclusão

### Informações do jogo
- `GET /api/games/<id>` - Dados do jogo da biblioteca
- `POST /api/games/<id>/info` - Busca e salva informações oficiais

## 5. Comunicacao com o Banco de Dados

Todas as operacoes SQL sao realizadas via Python usando o modulo `sqlite3` nativo. O modulo `backend/database.py` centraliza:

- `get_connection()`: Abre conexao com PRAGMA foreign_keys = ON
- `init_db()`: Cria todas as tabelas e indices
- `migrate_db()`: Executa migracoes seguras de estrutura
- `backup_db()`: Cria copia de backup do arquivo .db

Relacionamentos consistentes sao garantidos por chaves estrangeiras com ON DELETE CASCADE.
