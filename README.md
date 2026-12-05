# GamesInfo

Sistema de acompanhamento pessoal de progresso em jogos eletronicos.

## Descricao

O GamesInfo e uma plataforma desktop para organizar o progresso pessoal em jogos, permitindo acompanhar conquistas, chefes derrotados, progresso de conclusao e informacoes oficiais sobre cada jogo.

## Tecnologias

- **Front-end:** HTML5, CSS3, JavaScript (sem frameworks pesados)
- **Back-end:** Python com Flask
- **Banco de dados:** SQLite (com suporte a migracao futura para PostgreSQL)
- **APIs externas:** RAWG (opcional), IGDB (opcional)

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
│   ├── api/                # Rotas da API
│   ├── services/           # Servicos de negocios
│   └── utils/              # Utilitarios
├── database/               # Banco de dados SQLite
├── frontend/
│   ├── static/
│   │   ├── css/            # Estilos
│   │   ├── js/             # JavaScript
│   │   └── images/         # Imagens
│   └── templates/          # Templates HTML
├── migrations/             # Migracoes de banco
└── docs/                   # Documentacao completa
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

- Busca inteligente de jogos com debounce
- Biblioteca pessoal de jogos (adicao manual)
- Informacoes automaticas de jogos (via API externa ou banco local)
- Sistema de conquistas (usuario marca manualmente)
- Sistema de chefes (usuario marca manualmente)
- Calculo de progresso de conclusao (50% conquistas, 50% chefes)
- Pagina individual de cada jogo
- Backup do banco de dados
- Tema preto, branco ou cinza
- Pesquisa somente na aba Adicionar Jogos
- Nome personalizado do usuario
- Decoracoes discretas de Natal

## Documentacao

Veja a pasta `docs/` para documentacao completa sobre arquitetura, banco de dados, pesquisa, funcionalidades, design, testes, instalacao e historico.

## Licenca

Uso pessoal e educacional.