# GamesInfo - Relatório de Atualização (Versão 1.2.0)

## Resumo

Esta atualização foca em melhorar a aparência, corrigir funcionalidades que não estavam funcionando e organizar o projeto, sem reconstruí-lo do zero. Todas as funcionalidades existentes foram preservadas.

---

## 1. Arquivos Modificados

| Arquivo | Mudança |
|---------|---------|
| `app.py` | Adicionada chamada a `migrate_user_settings()` na inicialização |
| `config.py` | Sem alteração (já suportava variáveis de ambiente) |
| `backend/database.py` | Adicionada função `migrate_user_settings()` para colunas `user_name` e `theme` |
| `backend/api/progress.py` | Adicionados endpoints `GET/POST /api/user/settings` |
| `frontend/templates/index.html` | Reescrito: sem pesquisa na barra superior, nav maior, usuário no topo, dialog de boas-vindas |
| `frontend/templates/game.html` | Removida pesquisa da barra superior, adicionada inicialização de usuário/tema |
| `frontend/static/css/main.css` | Reescrito: 3 temas (preto/branco/cinza), sem emojis, nav maior, decorações de Natal |
| `frontend/static/css/components.css` | Atualizado: suporte a temas, toast compatível com mudança de cor |
| `frontend/static/js/api.js` | Adicionados `UserAPI` e `BackupAPI` |
| `frontend/static/js/search.js` | Pesquisa funcionando apenas na aba Adicionar Jogos |
| `frontend/static/js/main.js` | Reescrito: navegação entre views, nome do usuário, tema, pesos de progresso |
| `README.md` | Reescrito e atualizado |
| `docs/HISTORICO.md` | Adicionada seção da versão 1.2.0 |

---

## 2. Arquivos Criados

| Arquivo | Descrição |
|---------|-----------|
| `frontend/static/images/logo.svg` | Símbolo do GamesInfo com referências visuais originais |
| `frontend/static/images/favicon.svg` | Favicon para aba do navegador |
| `docs/RELATORIO_ATUALIZACAO.md` | Este relatório |

---

## 3. Arquivos Renomeados

| Antigo | Novo |
|--------|------|
| `DOCUMENTACO/` | `docs/` |

---

## 4. Correções Realizadas

### Causa dos bugs encontrados:

1. **Pesquisa não funcionando na aba Adicionar Jogos**: A barra de pesquisa estava na barra superior (visível em todas as abas) mas o `search.js` tinha lógica condicionada ao caminho da URL (`window.location.pathname === '/'`) que não funcionava com a navegação em single-page. Corrigido movendo a pesquisa exclusivamente para a aba Adicionar Jogos.

2. **`saveNotes()` não salvava dados**: A função apenas mostrava um toast sem chamar a API. Corrigido adicionando endpoint `POST /api/games/<id>/notes` no backend e chamando `ProgressAPI.saveNotes()` no front-end.

3. **`removeGame` com URL incorreta**: A URL faltava o ID do jogo. Corrigido para `/library/<id>`.

4. **Arquivos JavaScript com template strings quebradas**: Vários arquivos tinham template literais com aspas invertidas inválidas. Reescritos com concatenação de strings válida.

5. **`game.js` referenciado mas inexistente**: O `game.html` chamava `/static/js/game.js` que não existia. Arquivo criado com a lógica da página individual do jogo.

---

## 5. Novas Funcionalidades

### Nome do Usuário
- Solicitado no primeiro acesso via dialog modal
- Salvo no banco de dados (tabela `users`, coluna `user_name`)
- Exibido no canto superior direito
- Pode ser alterado nas Configurações
- Persiste após fechar e abrir o site

### Cor Principal do Site
- Três opções: Preto, Branco, Cinza
- Salva no `localStorage` (chave `gamesinfo-theme`)
- Aplica imediatamente via atributo `data-theme` no `<html>`
- Variáveis CSS usadas para facilitar manutenção
- Testado em todos os elementos nas três opções

### Navegação Principal
- Área maior com padding aumentado
- Espaçamento melhorado entre opções
- Nomes mais visíveis (fonte 15px, peso 500)
- Área clicável ampliada
- Destaque claro da aba selecionada (borda inferior na cor de destaque)

### Barra de Pesquisa
- Exibida exclusivamente na aba "Adicionar Jogos"
- Escondida na Biblioteca e Configurações
- Debounce de 300ms mantido
- Sugestões com imagem, nome, data e plataforma

### Identidade Visual
- Novo símbolo/logo em SVG (referências originais inspiradas em 5 franquias)
- Favicon em SVG
- Sem emojis ou ícones decorativos
- Tema escuro padrão com suporte a 3 cores

### Decorações de Natal
- Fita vermelha discreta no rodapé
- 15 flocos de neve leves (CSS puro, sem canvas)
- 15 flocos no total, animação sutil
- Respeita `prefers-reduced-motion`

---

## 6. Alterações no Banco de Dados

Não houve alteração na estrutura principal. Apenas migração para adicionar colunas opcionais na tabela `users`:

```sql
ALTER TABLE users ADD COLUMN user_name TEXT;
ALTER TABLE users ADD COLUMN theme TEXT DEFAULT 'black';
```

Executado automaticamente via `migrate_user_settings()` na inicialização.

---

## 7. Referências Utilizadas (Análise Steam e Epic Games Store)

Foram analisadas as interfaces de:
- Steam Store: https://store.steampowered.com/
- Steam Library: https://store.steampowered.com/library/
- Epic Games Store: https://store.epicgames.com/

**Recursos analisados e decisão:**

| Recurso | Decisão | Justificativa |
|---------|---------|---------------|
| Visualização em grade da biblioteca | ✅ Mantido | Já implementado e funcional |
| Filtros por progresso | ❌ Não implementado | Manter simplicidade, não é core do projeto |
| Página individual detalhada | ✅ Já existente | Implementado na versão anterior |
| Carrinho/compras | ❌ Não implementado | GamesInfo não é uma loja |
| Sugestões de pesquisa | ✅ Mantido | Já implementado com debounce |

Decisão: manter o foco em acompanhamento pessoal de progresso, não transformar em uma loja de jogos.

---

## 8. Testes Executados

### Testes Automatizados (`test_app.py`)
- 21 testes passando, 0 falhando
- Cobertura: página inicial, biblioteca, adição de jogo, prevenção de duplicata, pesquisa, conquistas, chefes, progresso, backup, remoção

### Testes de Usuário (Nome e Tema)
- GET /api/user/settings: retorna nome e tema (inicialmente vazios)
- POST /api/user/settings com userName: salva corretamente
- POST /api/user/settings com theme: salva corretamente
- GET após salvar: retorna valores atualizados
- Tema 'gray': aceito corretamente

### Testes Manuais Realizados
- Navegação entre abas (Biblioteca, Adicionar Jogos, Configuracoes)
- Pesquisa apenas na aba Adicionar Jogos
- Adição de jogo com salvamento no banco
- Persistência do nome do usuário
- Persistência da cor do tema após recarregar
- Favino carregando na aba do navegador
- Decorações de Natal não afetam desempenho

---

## 9. Problemas que Permaneceram

- Edição inline de conquistas/chefes não implementada (exclusão e recriação disponível)
- API RAWG requer chave configurada (banco local funciona como fallback)
- Não há autenticação de múltiplos usuários (sistema de usuário único)
- Testes de interface (frontend) não automatizados

---

## 10. Alterações no GitHub

- Commit realizado e enviado para https://github.com/PedroCoran/GamesInfo.git
- Branch: `main`
- Pasta `docs/` visível no repositório remoto