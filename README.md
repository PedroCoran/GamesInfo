# GamesInfo

Sistema de acompanhamento pessoal de progresso em jogos eletronicos.

## Descricao

O GamesInfo e uma plataforma desktop para organizar o progresso pessoal em jogos, permitindo acompanhar conquistas, chefes derrotados, progresso de conclusao e informacoes oficiais sobre cada jogo. Cada usuario tem sua propria conta com dados isolados e salvos no banco de dados.

## Tecnologias

- **Front-end:** HTML5, CSS3, JavaScript (sem frameworks pesados)
- **Back-end:** Python com Flask
- **Banco de dados:** SQLite (com suporte a migracao futura para PostgreSQL)
- **APIs externas:** RAWG (opcional), IGDB (opcional)
- **Autenticacao:** Werkzeug security (senha hash), Flask sessions

## Estrutura do Projeto

```
GamesInfo/
├── app.py                  # Aplicacao Flask principal
├── config.py               # Configuracoes
├── run.py                  # Ponto de entrada
├── requirements.txt        # Dependencias Python
├── .env.example            # Exemplo de variaveis de ambiente
├── backend/
│   ├── database.py         # Gerenciamento SQLite
│   ├── api/                # Rotas da API (jogos, biblioteca, conquistas, chefes, progresso, auth)
│   ├── services/           # Servicos de negocios (pesquisa, informacoes)
│   └── utils/              # Utilitarios
├── database/               # Banco de dados SQLite
├── frontend/
│   ├── static/
│   │   ├── css/            # Estilos (tema preto/branco/marrom)
│   │   ├── js/             # JavaScript (API, biblioteca, busca, jogo, conquistas, chefes, progresso, principal)
│   │   └── images/         # Imagens (jogos.png - icone principal)
│   └── templates/          # Templates HTML (index, game)
├── docs/                   # Documentacao completa
├── migrations/             # Migracoes de banco
└── test_app.py             # Testes automatizados
├── test_search.py          # 100 testes de pesquisa
```

## Instalacao

1. Clone o repositorio ou extraia os arquivos
2. Instale as dependencias:
   ```
   pip install -r requirements.txt
   ```
3. Copie o arquivo de ambiente:
   ```
   copy .env.example .env
   ```
4. Execute o servidor:
   ```
   python run.py
   ```
5. Acesse: http://127.0.0.1:5000

## Funcionalidades

- **Autenticacao de usuarios:** Cadastro, login e logout com senha hash segura
- **Biblioteca pessoal de jogos:** Adicao manual de jogos
- **Pesquisa inteligente:** Busca por nome, plataforma, franquia com debounce
- **Sistema de conquistas:** Usuario marca manualmente
- **Sistema de chefes:** Usuario marca manualmente
- **Calculo de progresso:** 50% conquistas, 50% chefes
- **Pagina individual de cada jogo:** Informacoes completas
- **Backup do banco de dados:** Backup automatico e manual
- **Temas:** Preto, Branco (bege), Marrom
- **Pesquisa somente na aba Adicionar Jogos**
- **Nome personalizado do usuario:** Exibido no canto superior direito
- **Pagina inicial (Menu):** Com opcoes de entrada e cadastro

## Documentacao

Veja a pasta `docs/` para documentacao completa sobre arquitetura, banco de dados, pesquisa, funcionalidades, design, testes, instalacao e historico.

## Licenca

Uso pessoal e educacional.
