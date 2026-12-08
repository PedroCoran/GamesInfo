# Changelog - GamesInfo

Todas as alteracoes notaveis neste projeto serao documentadas neste arquivo.

## [2.0.0] - 2026-12-08

### Removido
- Sistema completo de contas (cadastro, login, logout, sessões)
- Rotas de autenticacao (`/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`)
- Middleware de autenticacao em rotas da API
- Botões "Sign in" e "Sign up" da aba Menu
- Modal de autenticacao (login/registro)
- Identificacao de usuario no canto superior direito
- Campo "Nome de Exibicao" da aba Configuracoes
- Aba "Adicionar Jogos" (substituída por pesquisa global)
- Quatro imagens decorativas antigas da aba Menu
- Indicador "0 jogos" da aba Biblioteca
- Rotas exclusivas de autenticacao do backend

### Adicionado
- Barra de pesquisa global integrada na area principal
- Integracao com Wikidata (busca de entidades por nome)
- Integracao com IGDB API (informacoes detalhadas)
- Integracao com Steam Web API / Steam Store (catalogo Steam)
- Debounce de 300ms na pesquisa
- Cancelamento de requisicoes pendentes (AbortController)
- Cache de resultados de pesquisa em memoria
- Deduplicacao de resultados entre fontes
- Quatro icones decorativos estilo Flaticon (controle, PC gamer, console, jogo)
- Mensagem de biblioteca vazia centralizada abaixo do título
- Cor Azul Bege (#8FA6B8) para texto "Tema aplicado"
- Tema persistido em localStorage (sem banco de dados)

### Modificado
- Biblioteca funciona sem autenticacao (usuario anonimo padrao ID=1)
- Todas as rotas da API funcionam sem sessao de usuario
- Pesquisa adiciona jogos diretamente à biblioteca
- Biblioteca exibe capa, nome, lancamento e resumo
- Nav bar lateral: apenas Menu, Biblioteca, Configuracoes

## [1.4.0] - 2026-12-06

### Adicionado
- Sistema de autenticacao (cadastro/login com bcrypt)
- Banco de dados com usuarios, bibliotecas, conquistas, chefes
- Pesquisa multi-API (RAWG, IGDB, TheGamesDB)
- Temas (Preto, Branco, Marrom)
- Importacao/Exportacao JSON
- Backup de banco de dados
- Notificacao "Jogo registrado!"

## [1.0.0] - 2026-12-04

### Adicionado
- Versao inicial do GamesInfo
- Biblioteca pessoal de jogos
- Conquistas e chefes por jogo
- Calculo de progresso de conclusao
- Tema escuro padrao
