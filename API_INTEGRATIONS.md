# Integracao com APIs Externas - GamesInfo

Este documento descreve a integracao do GamesInfo com as tres fontes de dados externas utilizadas na pesquisa global de jogos.

## Visao Geral

A pesquisa global do GamesInfo integra tres fontes de dados para fornecer resultados abrangentes:

| Fonte | Papel | Chave Necessaria |
|-------|-------|------------------|
| Wikidata | Fonte principal (busca por entidade) | Nao |
| IGDB API | Fonte secundaria (detalhes do jogo) | Sim (Client ID + Secret) |
| Steam Store | Fonte complementar (catalogo Steam) | Sim (API Key) |

## 1. Wikidata

### Endpoint
```
GET https://www.wikidata.org/w/api.php?action=wbsearchentities&search=<query>&language=pt-br,en&format=json&limit=10
```

### Funcionamento
- Busca entidades por nome utilizando a API de busca de entidades do Wikidata
- Filtra resultados que parecem ser video games baseado na descricao
- Retorna: nome, descricao, QID

### Detalhes via SPARQL
Para obter informacoes estruturadas (desenvolvedora, publicadora, genero, plataforma, data de lancamento), consultas SPARQL sao utilizadas no endpoint `https://query.wikidata.org/sparql`.

### Credenciais
Nenhuma chave de API necessaria. Usa User-Agent personalizado para identificacao.

### Limitacoes
- Nem toda entidade no Wikidata tem descricao indicando que e um video game
- Dados podem estar incompletos para jogos menos conhecidos
- Consultas SPARQL pesadas sao evitadas

## 2. IGDB API

### Endpoint
```
POST https://api.igdb.com/v4/games
```

### Autenticacao
OAuth2 client credentials via `https://id.twitch.tv/oauth2/token`

### Campos buscados
- name, slug, first_release_date
- involved_companies.company.name (desenvolvedora/publicadora)
- genres.name (genero)
- platforms.name (plataformas)
- cover.url (capa)
- summary (resumo)

### Credenciais
Armazenadas em variaveis de ambiente:
- `IGDB_CLIENT_ID`
- `IGDB_CLIENT_SECRET`

Nunca expostas no frontend. Todas as chamadas sao feitas pelo backend Python.

### Limitacoes
- Requer cadastro como desenvolvedor na Twitch/IGDB
- Rate limits da API se aplicam

## 3. Steam Web API / Steam Store

### Endpoint de busca
```
GET https://store.steampowered.com/api/storesearch/?term=<query>&l=portuguese&cc=br&f=games
```

### Endpoint de detalhes
```
GET https://store.steampowered.com/api/appdetails?appids=<appid>&cc=br&l=portuguese
```

### Credenciais
Armazenada em variavel de ambiente:
- `STEAM_API_KEY`

### Limitacoes
- O endpoint antigo `ISteamApps/GetAppList/v2` foi declarado obsoleto e nao e usado
- Nem todos os endpoints da Steam Store possuem documentacao oficial publica
- Alternativas tecnicamente validas sao implementadas quando necessario

## Deduplicacao de Resultados

Quando o mesmo jogo aparece em multiplas fontes, o sistema:
1. Normaliza nomes para comparacao (lowercase, trim)
2. Mantem a primeira ocorrencia encontrada
3. Combina informacoes disponíveis de todas as fontes
4. Prioriza dados mais completos e confiáveis

Identificadores utilizados:
- Wikidata QID
- IGDB ID
- Steam AppID
- Nome normalizado

## Tratamento de Falhas

- Cada fonte e consultada de forma independente
- Falha em uma fonte nao impede o funcionamento das outras
- Fallback para banco local quando todas as fontes externas falham
- Cache em memoria (TTL 24 horas, maximo 100 entradas)
- Debounce de 300ms para evitar requisicoes excessivas
- Cancelamento de requisicoes pendentes quando nova busca eh iniciada

## Exemplo de Resposta da API de Pesquisa

```json
{
  "results": [
    {
      "id": "wikidata_Q12345",
      "name": "Minecraft",
      "slug": "minecraft",
      "release_date": "2011-11-18",
      "developer": "Mojang Studios",
      "publisher": "Xbox Game Studios",
      "genre": "Sandbox",
      "platforms": ["PC", "PlayStation", "Xbox", "Nintendo Switch", "Mobile"],
      "franchise": "Minecraft",
      "cover_url": "https://...",
      "description": "Sandbox game...",
      "source": "wikidata",
      "wikidata_qid": "Q12345"
    }
  ],
  "query": "minecraft",
  "total": 1,
  "message": null
}
```
