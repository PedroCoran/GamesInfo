# GamesInfo - Testes

## 1. Testes Realizados

### Funcionamento do Servidor
- Inicialização do servidor Flask em http://127.0.0.1:5000
- Carregamento da página inicial (index.html)
- Carregamento da página individual do jogo (game.html)

### Pesquisa de Jogos
- Busca por "zelda" retorna The Legend of Zelda: Breath of the Wild, Tears of the Kingdom, Ocarina of Time
- Debounce de 300ms funcionando (não dispara requisição a cada tecla)
- Mínimo de 2 caracteres para buscar
- Mensagem "Nenhum jogo encontrado" quando não há resultados
- Sugestões exibidas com capa, nome, data de lançamento, plataforma/franquia

### Biblioteca Pessoal
- Adicionar jogo à biblioteca (sucesso)
- Prevenção de duplicatas (retorna 409 se já existe)
- Listagem de jogos da biblioteca
- Remoção de jogo da biblioteca

### Sistema de Conquistas
- Adicionar conquista manualmente
- Marcar conquista como concluída (salva data automaticamente)
- Desmarcar conquista (remove data ou mantém original)
- Contador de conquistas (total, concluídas, pendentes)
- Filtro por todas/concluídas/pendentes
- Exclusão de conquista

### Sistema de Chefes
- Adicionar chefe manualmente
- Marcar chefe como derrotado (salva data automaticamente)
- Desmarcar chefe
- Contador de chefes (total, derrotados, restantes)
- Filtro por todos/derrotados/não derrotados
- Exclusão de chefe

### Cálculo de Progresso
- Jogo com conquistas e chefes: média ponderada 50/50
- Jogo com apenas conquistas: usa progresso das conquistas
- Jogo com apenas chefes: usa progresso dos chefes
- Jogo sem itens: "Sem progresso registrado"
- Barra de progresso atualiza visualmente
- Pesos configuráveis (padrão 50% conquistas, 50% chefes)

### Banco de Dados
- Persistência após fechar e abrir novamente (arquivo SQLite local)
- Relacionamentos consistentes (chave estrangeira com CASCADE)
- Prevenção de registros duplicados (UNIQUE user_id + external_id)
- Backup do banco de dados

## 2. Resultados

Todos os testes de funcionalidade passaram com sucesso:
- ✅ Servidor inicia e responde
- ✅ Pesquisa retorna sugestões corretas
- ✅ Jogos adicionados à biblioteca persistem
- ✅ Conquistas são marcadas e salvam estado
- ✅ Chefes são marcados e salvam estado
- ✅ Progresso calcula corretamente (50/50)
- ✅ Dados persistem no banco SQLite

## 3. Bugs Encontrados e Corrigidos

| Bug | Descrição | Correção |
|-----|-----------|----------|
| Texto do progresso invertido | Quando havia progresso, mostrava "Sem progresso registrado" | Invertida a condição ternária em progress.py |
| Codificação UTF-8 | Arquivos Python com caracteres acentuados causavam SyntaxError | Reescritos com declaração # -*- coding: utf-8 -*- |
| Prefixo da API | Rotas estavam sem /api no teste | As rotas usam url_prefix="/api" corretamente |

## 4. Limitações

- Não há autenticação de usuário (sistema de usuário único padrão)
- API RAWG requer chave de API configurada (opcional)
- Sem sincronização em nuvem (dados locais apenas)
- Edição de conquistas/chefes limitada (exclusão e recriação disponível)
- Não há detecção automática de conquistas/chefes (por design, conforme requisito)
- Testes realizados manualmente (não há suite de testes automatizados)
