# GamesInfo - Pesquisa de Jogos

## 1. Funcionamento da Pesquisa

A barra de pesquisa fica no canto superior direito da interface com o placeholder:
"Digite o nome do jogo aqui"

### Fluxo
1. O usuario digita na barra de pesquisa
2. Um debounce de 300ms atrasa a requisicao (evita consultas excessivas)
3. Minimo de 2 caracteres para disparar a busca
4. O sistema consulta as fontes disponiveis (API externa RAWG se configurada, senao banco local)
5. Sugestoes sao exibidas automaticamente abaixo do campo
6. Navegacao pelas sugestoes usando teclado (ArrowUp/ArrowDown/Enter)
7. Selecao com mouse clicando na sugestao
8. Indicador de carregamento durante a requisicao
9. Mensagem quando nenhum resultado e encontrado
10. Tratamento de falhas de conexao

## 2. Fontes Utilizadas

### Fonte Principal (opcional)
- **RAWG API** (https://rawg.io/apidocs): API de jogos com nomes, capas, datas, desenvolvedoras, distribuidoras, generos e plataformas. Requer chave de API gratuita.

### Fonte Secundaria (fallback)
- **Banco local embutido**: Contem 10 jogos populares (The Legend of Zelda, Elden Ring, God of War, The Witcher 3, etc.) com informacoes basicas. Usado quando nao ha API configurada ou houve falha de conexao.

### Prioridade
1. API RAWG (se chave configurada e disponível)
2. Banco local (sempre disponível)

## 3. Estrategia de Cache

- Informacoes dos jogos sao salvas no banco de dados SQLite após a primeira consulta
- Consultas subsequentes usam os dados salvos (evita pesquisas repetidas)
- Campo `last_updated` registra a data da ultima atualizacao
- Campo `source_info` identifica a origem da informacao

## 4. Tratamento de Informacoes Ausentes

- Campos nao preenchidos exibem valores vazios ou placeholders
- Imagem de capa ausente usa placeholder SVG
- Quando nao ha informacao oficial, o usuario pode cadastrar manualmente
- Nunca sao inventadas informacoes
- A fonte de cada informacao e identificada explicitamente

## 5. Debounce e Controle de Requisicoes

- Debounce de 300ms: so dispara a busca apos o usuario parar de digitar por 300ms
- Minimo de 2 caracteres para evitar buscas muito curtas
- Limite maximo de 10 resultados por consulta
- Tratamento de excecoes em caso de falha de rede
- Fallback automatico para banco local se a API externa falhar
