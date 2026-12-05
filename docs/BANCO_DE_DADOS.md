# GamesInfo - Banco de Dados

## 1. Estrutura das Tabelas

### users
| Campo | Tipo | Descricao |
|-------|------|-----------|
| id | INTEGER PK | Identificador do usuario |
| username | TEXT | Nome do usuario (padrao: usuario) |
| settings | TEXT | Configuracoes em JSON |
| created_at | TEXT | Data de criacao |

### games (biblioteca pessoal)
| Campo | Tipo | Descricao |
|-------|------|-----------|
| id | INTEGER PK | Identificador do jogo |
| user_id | INTEGER FK | Usuario dono do jogo |
| external_id | TEXT | ID externo (RAWG, local, etc) |
| slug | TEXT | Slug amigavel do nome |
| name | TEXT | Nome oficial do jogo |
| description | TEXT | Descricao |
| release_date | TEXT | Data de lancamento |
| developer | TEXT | Desenvolvedora |
| publisher | TEXT | Distribuidora |
| genre | TEXT | Genero |
| platforms | TEXT | Plataformas (JSON array) |
| franchise | TEXT | Franquia |
| official_site | TEXT | Site oficial |
| trailer_url | TEXT | URL do trailer |
| cover_url | TEXT | URL da capa |
| source_info | TEXT | Informacoes de fonte em JSON |
| last_updated | TEXT | Ultima atualizacao |
| achievement_weight | INTEGER | Peso das conquistas (padrao 50) |
| boss_weight | INTEGER | Peso dos chefes (padrao 50) |
| created_at | TEXT | Data de adicao |

### achievements
| Campo | Tipo | Descricao |
|-------|------|-----------|
| id | INTEGER PK | Identificador |
| game_id | INTEGER FK | Jogo ao qual pertence |
| external_id | TEXT | ID externo da conquista |
| name | TEXT | Nome da conquista |
| description | TEXT | Descricao |
| icon_url | TEXT | URL do icone |
| is_completed | INTEGER | 1=concluida, 0=pendente |
| completed_at | TEXT | Data de conclusao |
| created_at | TEXT | Data de criacao |

### bosses
| Campo | Tipo | Descricao |
|-------|------|-----------|
| id | INTEGER PK | Identificador |
| game_id | INTEGER FK | Jogo ao qual pertence |
| external_id | TEXT | ID externo do chefe |
| name | TEXT | Nome do chefe |
| description | TEXT | Descricao opcional |
| image_url | TEXT | URL da imagem |
| is_defeated | INTEGER | 1=derrotado, 0=nao derrotado |
| defeated_at | TEXT | Data da derrota |
| notes | TEXT | Observacoes pessoais |
| created_at | TEXT | Data de criacao |

### game_notes
| Campo | Tipo | Descricao |
|-------|------|-----------|
| id | INTEGER PK | Identificador |
| game_id | INTEGER FK | Jogo (UNIQUE) |
| content | TEXT | Conteudo da anotacao |
| updated_at | TEXT | Ultima atualizacao |

### change_log (auditoria)
| Campo | Tipo | Descricao |
|-------|------|-----------|
| id | INTEGER PK | Identificador |
| table_name | TEXT | Tabela alterada |
| record_id | INTEGER | ID do registro |
| action | TEXT | Tipo de acao (INSERT, UPDATE, DELETE) |
| old_values | TEXT | Valores anteriores em JSON |
| new_values | TEXT | Valores novos em JSON |
| created_at | TEXT | Data da alteracao |

## 2. Relacionamentos

- users 1:N games (user_id -> users.id, ON DELETE CASCADE)
- games 1:N achievements (game_id -> games.id, ON DELETE CASCADE)
- games 1:N bosses (game_id -> games.id, ON DELETE CASCADE)
- games 1:1 game_notes (game_id -> games.id, UNIQUE)

## 3. Regras de Persistencia

- Prevencao de duplicatas: UNIQUE(user_id, external_id) na tabela games
- Chave estrangeira com ON DELETE CASCADE para manter integridade
- Validacao de entrada nas rotas da API (campos obrigatorios)
- Dados salvos imediatamente apos cada acao do usuario
- Persistencia garantida apos fechar e abrir o aplicativo (arquivo .db local)

## 4. Estrategia de Backup

- Funcao `backup_db()` copia o arquivo .db para um arquivo com timestamp
- Nome do backup: gamesinfo_backup_YYYYMMDD_HHMMSS.db
- Pode ser executado manualmente ou agendado
- Restauracao: substituir o arquivo gamesinfo.db pelo backup

## 5. Migracoes

- Funcao `migrate_db()` verifica colunas existentes antes de adicionar
- Permite evolucao segura da estrutura sem perda de dados
- Suporta migracao futura para PostgreSQL (estrutura desacoplada via SQL padrao)
