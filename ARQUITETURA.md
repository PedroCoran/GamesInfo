# Arquitetura - GamesInfo

## Visao Geral de Arquitetura

O GamesInfo segue uma arquitetura monolítica simples com separacao clara entre backend (Flask + SQLite) e frontend (HTML/CSS/JS vanilla).

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENTE (Navegador)                      │
│  ┌─────────────┐  ┌─────────────┐  ┌───────────────────┐   │
│  │   index.html│  │   main.css  │  │   components.css  │   │
│  │   (SPA)     │  │ (3 temas)   │  │ (toasts, etc.)    │   │
│  └──────┬──────┘  └──────┬──────┘  └─────────┬────────┘   │
│         │                │                   │              │
│  ┌──────▼──────┐  ┌──────▼──────┐  ┌─────────▼────────┐   │
│  │    api.js   │  │ search.js   │  │   library.js     │   │
│  │ (Camada API)│  │ (Busca global│  │ (Biblioteca)     │   │
│  │             │  │  + debounce)│  │                  │   │
│  └──────┬──────┘  └──────┬──────┘  └─────────┬────────┘   │
│         │                │                   │              │
│  ┌──────▼────────────────▼─────────▼──────────────┐   │
│  │              main.js (Controlador)              │   │
│  │      Navegacao, tema, pesos, conquistas         │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │ HTTP/JSON
                              │
┌─────────────────────────────────────────────────────────────┐
│                   SERVIDOR (Flask + Python)                 │
│  ┌─────────────┐  ┌─────────────┐  ┌───────────────────┐   │
│  │    app.py   │  │ config.py   │  │  database.py      │   │
│  │ (Rotas web) │  │ (Configur.) │  │ (SQLite + SQL)    │   │
│  └──────┬──────┘  └──────┬──────┘  └─────────┬────────┘   │
│         │                │                   │              │
│  ┌──────▼──────┐  ┌──────▼──────┐  ┌─────────▼────────┐   │
│  │   API Blue-  │  │search_service│ │ info_service   │   │
│  │  prints:     │  │   (Wikidata, │ │ (Detalhes)     │   │
│  │  games,      │  │  IGDB, Steam)│ │                  │   │
│  │  library,    │  │             │ │                  │   │
│  │  achiev.,    │  └─────────────┘ └─────────────────┘   │
│  │  bosses,     │                                        │
│  │  progress    │                                        │
│  └─────────────┘                                        │
└─────────────────────────────────────────────────────────────┘
                              │
                    SQLite (database/gamesinfo.db)
```

## Camadas

### 1. Camada de Apresentacao (Frontend)

Tecnologias: HTML5, CSS3, JavaScript (ES6+ vanilla, sem frameworks)

- **index.html**: Single Page Application com navegacao por abas (Menu, Biblioteca, Configuracoes, Pesquisa Global)
- **main.css**: Estilos com suporte a 3 temas via CSS custom properties (`data-theme`)
- **components.css**: Estilos de componentes reutilizaveis (toasts, skeleton loading)
- **api.js**: Wrapper sobre `fetch()` para comunicacao com o backend
- **search.js**: Busca inteligente com debounce (300ms), min 2 caracteres, navegacao por teclado
- **library.js**: Listagem, adicao e remocao de jogos na biblioteca
- **main.js**: Controlador principal, navegacao, tema, pesos de progresso

### 2. Camada de Aplicacao (Backend)

Tecnologias: Python 3.15, Flask 3.0.0, Flask-CORS

- **app.py**: Factory da aplicacao Flask, configuracao de sessao, rotas de paginas estaticas
- **config.py**: Carregamento de variaveis de ambiente (.env), classes de configuracao
- **database.py**: Gerenciamento SQLite, criacao de tabelas, migracoes, backup

### 3. Camada de API (Blueprints Flask)

Todos os endpoints sob o prefixo `/api`:

| Blueprint | Endpoints | Descricao |
|-----------|-----------|-----------|
| `games_bp` | `/api/search`, `/api/games/<id>`, `/api/games/<id>/info` | Pesquisa global e informacoes |
| `library_bp` | `/api/library` (GET, POST, DELETE) | Biblioteca pessoal |
| `achievements_bp` | `/api/games/<id>/achievements`, `/api/achievements/<id>` | Conquistas |
| `bosses_bp` | `/api/games/<id>/bosses`, `/api/bosses/<id>` | Chefes |
| `progress_bp` | `/api/games/<id>/progress`, `/api/games/<id>/notes`, `/api/backup` | Progresso, notas, backup |

### 4. Camada de Servicos

- **search_service.py**: Orquestra busca em Wikidata + IGDB + Steam + banco local, com cache e deduplicacao
- **info_service.py**: Obtem informacoes detalhadas de jogos por fonte externa

## Banco de Dados

Banco SQLite local (`database/gamesinfo.db`) com as seguintes tabelas:

- **users**: Usuarios (mantido para compatibilidade, usuario anonimo ID=1)
- **games**: Biblioteca pessoal (um por usuario)
- **achievements**: Conquistas por jogo
- **bosses**: Chefes por jogo
- **game_notes**: Anotacoes por jogo
- **change_log**: Auditoria de alteracoes

## Seguranca

- Senhas nunca armazenadas em texto puro (versao anterior usava bcrypt)
- Chaves de API em variaveis de ambiente (nunca no frontend)
- Sessao Flask com cookie HttpOnly, SameSite=Lax
- CORS com suporte a credenciais
- Headers de seguranca (X-Content-Type-Options, X-Frame-Options, Referrer-Policy)

## Desempenho

- Debounce de 300ms na pesquisa (evita requisicoes por tecla)
- Cancelamento de requisicoes pendentes via AbortController
- Cache em memoria (TTL 24 horas, max 100 entradas)
- Limite de 10 resultados por fonte
- Deduplicacao de resultados entre fontes

## Limitações

- Banco SQLite local nao e adequado para uso multiplos usuarios simultaneos
- Sem chaves de API configuradas, pesquisa limitada a Wikidata + banco local
- Steam Store search nao tem API publica totalmente documentada
- Nao ha integracao oficial com HowLongToBeat
