# GamesInfo

Sistema de gerenciamento de biblioteca de jogos com pesquisa global integrada a multiplas fontes de dados (Wikidata, IGDB, Steam).

## Sobre o Projeto

O GamesInfo e uma aplicacao web para organizar sua colecao de jogos, acompanhar conquistas, registrar chefes derrotados e controlar o progresso de conclusao de cada jogo.

Esta versao (2.0.0) removeu completamente o sistema de contas (cadastro/login) e implementou uma nova barra de pesquisa global integrada a fontes de dados externas.

## Funcionalidades

- **Pesquisa global de jogos**: Busque jogos por nome usando Wikidata, IGDB e Steam como fontes de dados
- **Biblioteca pessoal**: Adicione jogos pesquisados diretamente à sua biblioteca
- **Acompanhamento de progresso**: Registre conquistas, chefes derrotados e anotações por jogo
- **Temas**: Escolha entre três temas visuais (Preto, Branco, Marrom)
- **Backup/Exportacao**: Exporte sua biblioteca em formato JSON
- **Sem cadastro**: Funciona imediatamente sem necessidade de conta ou login

## Estrutura do Projeto

```
GamesInfo/
├── app.py                      # Aplicacao Flask principal
├── config.py                   # Configuracoes e variaveis de ambiente
├── requirements.txt            # Dependencias Python
├── test_app.py                 # Testes da aplicacao
├── test_search.py              # Testes de pesquisa
├── backend/
│   ├── database.py             # Gerenciamento do banco SQLite
│   ├── api/
│   │   ├── games.py            # API de pesquisa e jogos
│   │   ├── library.py          # API da biblioteca pessoal
│   │   ├── achievements.py     # API de conquistas
│   │   ├── bosses.py           # API de chefes
│   │   └── progress.py         # API de progresso e backup
│   └── services/
│       ├── search_service.py   # Servico de pesquisa global (Wikidata, IGDB, Steam)
│       └── info_service.py     # Servico de informacoes detalhadas
├── frontend/
│   ├── templates/
│   │   └── index.html          # Pagina principal (SPA)
│   └── static/
│       ├── css/
│       │   ├── main.css        # Estilos principais (3 temas)
│       │   └── components.css  # Estilos de componentes
│       ├── js/
│       │   ├── api.js          # Camada de API frontend
│       │   ├── search.js       # Busca inteligente com debounce
│       │   ├── library.js      # Gerenciamento da biblioteca
│       │   ├── main.js         # Controlador principal
│       │   └── ...             # Outros modulos JS
│       └── images/
│           ├── jogos.png       # Logo principal
│           ├── icon-controller.svg   # Icone decorativo (controle)
│           ├── icon-pc.svg     # Icone decorativo (PC gamer)
│           ├── icon-console.svg      # Icone decorativo (console)
│           └── icon-game.svg   # Icone decorativo (jogo)
├── database/
│   └── gamesinfo.db            # Banco de dados SQLite
├── docs/                       # Documentacao detalhada
└── .env.example                # Exemplo de variaveis de ambiente
```

## Instalacao

```bash
# Clone o repositorio
git clone <repositorio>
cd GamesInfo

# Instale dependencias
pip install -r requirements.txt

# Configure variaveis de ambiente (opcional para APIs externas)
cp .env.example .env
# Edite .env com suas chaves de API

# Execute a aplicacao
python run.py
```

## Variaveis de Ambiente

| Variavel | Descricao | Obrigatorio |
|----------|-----------|-------------|
| `SECRET_KEY` | Chave secreta Flask | Nao (valor padrao usado) |
| `DATABASE_PATH` | Caminho do banco SQLite | Nao |
| `IGDB_CLIENT_ID` | Client ID da API IGDB | Nao (pesquisa limitada sem) |
| `IGDB_CLIENT_SECRET` | Client Secret da API IGDB | Nao (pesquisa limitada sem) |
| `STEAM_API_KEY` | Chave da API Steam Web | Nao (pesquisa limitada sem) |
| `RAWG_API_KEY` | Chave da API RAWG (legacy) | Nao |
| `THEGAMESDB_API_KEY` | Chave da API TheGamesDB (legacy) | Nao |

## Fontes de Dados de Pesquisa

1. **Wikidata**: Busca de entidades por nome. Nao requer chave de API.
2. **IGDB**: Informacoes detalhadas de jogos (capa, genero, plataforma, etc.). Requer Client ID e Client Secret da Twitch/IGDB.
3. **Steam**: Informacoes da Steam Store (nome, imagem, descricao, data de lancamento). Requer Steam API Key.

## Testes

```bash
pip install pytest
python -m pytest test_app.py test_search.py -v
```

## Licensa

Projeto desenvolvido por Pedro Julio Coran.

## Creditos de Icones

Os icones decorativos da aba Menu sao ilustrações originais criadas para o projeto, inspiradas no estilo Thin do Flaticon.
