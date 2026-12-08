# -*- coding: utf-8 -*-
"""Servico de pesquisa de jogos global do GamesInfo.

Integra tres fontes de dados para pesquisa inteligente de jogos:
1. Wikidata - Fonte principal (busca de entidades por nome)
2. IGDB API - Fonte secundaria (informacoes detalhadas de jogos)
3. Steam Web API / Steam Store - Fonte complementar (catalogo da Steam)

Implementa cache em memoria para pesquisas repetidas e controle de requisicoes
para evitar sobrecarregar as APIs externas.
"""

import requests
import re
import time
from config import Config

LOCAL_GAMES_DB = [
    {
        "id": "local_1",
        "name": "The Legend of Zelda: Breath of the Wild",
        "slug": "the-legend-of-zelda-breath-of-the-wild",
        "release_date": "2017-03-03",
        "developer": "Nintendo EPD",
        "publisher": "Nintendo",
        "genre": "Action-adventure",
        "platforms": ["Nintendo Switch", "Wii U"],
        "franchise": "The Legend of Zelda",
        "cover_url": "/static/images/placeholder.svg",
        "description": "Um mundo aberto vasto repleto de aventuras e descobertas.",
        "source": "local"
    },
    {
        "id": "local_2",
        "name": "The Legend of Zelda: Tears of the Kingdom",
        "slug": "the-legend-of-zelda-tears-of-the-kingdom",
        "release_date": "2023-05-12",
        "developer": "Nintendo EPD",
        "publisher": "Nintendo",
        "genre": "Action-adventure",
        "platforms": ["Nintendo Switch"],
        "franchise": "The Legend of Zelda",
        "cover_url": "/static/images/placeholder.svg",
        "description": "Continuacao direta de Breath of the Wild com novos poderes e criatividade.",
        "source": "local"
    },
    {
        "id": "local_3",
        "name": "The Legend of Zelda: Ocarina of Time",
        "slug": "the-legend-of-zelda-ocarina-of-time",
        "release_date": "1998-11-21",
        "developer": "Nintendo EAD",
        "publisher": "Nintendo",
        "genre": "Action-adventure",
        "platforms": ["Nintendo 64"],
        "franchise": "The Legend of Zelda",
        "cover_url": "/static/images/placeholder.svg",
        "description": "O classico que definiu o genero de acao-aventura em 3D.",
        "source": "local"
    },
    {
        "id": "local_4",
        "name": "Elden Ring",
        "slug": "elden-ring",
        "release_date": "2022-02-25",
        "developer": "FromSoftware",
        "publisher": "Bandai Namco",
        "genre": "Action RPG",
        "platforms": ["PlayStation 4", "PlayStation 5", "Xbox One", "Xbox Series X/S", "PC"],
        "franchise": "Soulsborne",
        "cover_url": "/static/images/placeholder.svg",
        "description": "Um mundo sombrio e desafiador criado por Hidetaka Miyazaki e George R.R. Martin.",
        "source": "local"
    },
    {
        "id": "local_5",
        "name": "God of War (2018)",
        "slug": "god-of-war-2018",
        "release_date": "2018-04-20",
        "developer": "Santa Monica Studio",
        "publisher": "Sony Interactive Entertainment",
        "genre": "Action-adventure",
        "platforms": ["PlayStation 4", "PC"],
        "franchise": "God of War",
        "cover_url": "/static/images/placeholder.svg",
        "description": "Kratos e Atreus em uma jornada pelos Nove Reinos da mitologia nordica.",
        "source": "local"
    },
    {
        "id": "local_6",
        "name": "God of War Ragnarok",
        "slug": "god-of-war-ragnarok",
        "release_date": "2022-11-09",
        "developer": "Santa Monica Studio",
        "publisher": "Sony Interactive Entertainment",
        "genre": "Action-adventure",
        "platforms": ["PlayStation 4", "PlayStation 5"],
        "franchise": "God of War",
        "cover_url": "/static/images/placeholder.svg",
        "description": "A conclusao da saga nordica de Kratos e Atreus.",
        "source": "local"
    },
    {
        "id": "local_7",
        "name": "The Witcher 3: Wild Hunt",
        "slug": "the-witcher-3-wild-hunt",
        "release_date": "2015-05-19",
        "developer": "CD Projekt RED",
        "publisher": "CD Projekt",
        "genre": "Action RPG",
        "platforms": ["PlayStation 4", "Xbox One", "PC", "Nintendo Switch"],
        "franchise": "The Witcher",
        "cover_url": "/static/images/placeholder.svg",
        "description": "Geralt de Rivia em uma busca pela filha adotiva em um mundo de fantasia sombria.",
        "source": "local"
    },
    {
        "id": "local_8",
        "name": "Red Dead Redemption 2",
        "slug": "red-dead-redemption-2",
        "release_date": "2018-10-26",
        "developer": "Rockstar Games",
        "publisher": "Rockstar Games",
        "genre": "Action-adventure",
        "platforms": ["PlayStation 4", "Xbox One", "PC", "Stadia"],
        "franchise": "Red Dead",
        "cover_url": "/static/images/placeholder.svg",
        "description": "Arthur Morgan e a gangue Van der Linde no Velho Oeste americano.",
        "source": "local"
    },
    {
        "id": "local_9",
        "name": "Hollow Knight",
        "slug": "hollow-knight",
        "release_date": "2017-02-24",
        "developer": "Team Cherry",
        "publisher": "Team Cherry",
        "genre": "Metroidvania",
        "platforms": ["PC", "Nintendo Switch", "PlayStation 4", "Xbox One"],
        "franchise": "Hollow Knight",
        "cover_url": "/static/images/placeholder.svg",
        "description": "Explore um mundo interconectado de cavernas e cidades esquecidas.",
        "source": "local"
    },
    {
        "id": "local_10",
        "name": "Celeste",
        "slug": "celeste",
        "release_date": "2018-01-25",
        "developer": "Matt Makes Games",
        "publisher": "Matt Makes Games",
        "genre": "Platformer",
        "platforms": ["PC", "Nintendo Switch", "PlayStation 4", "Xbox One"],
        "franchise": "Celeste",
        "cover_url": "/static/images/placeholder.svg",
        "description": "Suba a montanha Celeste em este desafiante plataforma.",
        "source": "local"
    },
]


# Cache em memoria para pesquisas repetidas (evita requisicoes desnecessarias)
_search_cache = {}
_cache_ttl = Config.CACHE_TTL_SECONDS if hasattr(Config, 'CACHE_TTL_SECONDS') else 86400


def _get_from_cache(query):
    """Retorna resultado do cache se ainda nao expirou."""
    query_key = query.lower().strip()
    if query_key in _search_cache:
        data, timestamp = _search_cache[query_key]
        if time.time() - timestamp < _cache_ttl:
            return data
        else:
            del _search_cache[query_key]
    return None


def _save_to_cache(query, data):
    """Salva resultado no cache."""
    query_key = query.lower().strip()
    _search_cache[query_key] = (data, time.time())
    # Limita o tamanho do cache para nao crescer indefinidamente
    if len(_search_cache) > 100:
        # Remove o mais antigo
        oldest_key = min(_search_cache.keys(), key=lambda k: _search_cache[k][1])
        del _search_cache[oldest_key]


def sanitize_query(query):
    if not query:
        return ""
    query = re.sub(r"[<>\\\"';]", "", query)
    return query.strip()


# ============================================================================
# WIKIDATA INTEGRACAO
# ============================================================================

def _format_wikidata_game(item):
    """Formata resultado da API Wikidata para formato padrao."""
    return {
        "id": "wikidata_" + str(item.get("id", "")),
        "name": item.get("name", "Desconhecido"),
        "slug": item.get("slug", ""),
        "release_date": item.get("release_date"),
        "developer": item.get("developer", ""),
        "publisher": item.get("publisher", ""),
        "genre": item.get("genre", ""),
        "platforms": item.get("platforms", []),
        "franchise": item.get("franchise", ""),
        "cover_url": item.get("cover_url", "/static/images/placeholder.svg"),
        "description": item.get("description", "")[:200] if item.get("description") else "",
        "source": "wikidata",
        "wikidata_qid": item.get("qid", ""),
    }


def search_wikidata_games(query, limit=10):
    """Busca jogos na API Wikidata usando busca de entidades."""
    if not query:
        return []

    try:
        # Busca entidades no Wikidata pelo nome
        url = Config.WIKIDATA_API_URL
        params = {
            "action": "wbsearchentities",
            "search": query,
            "language": "pt-br,en",
            "format": "json",
            "limit": limit,
            "type": "item",
        }
        headers = {
            "User-Agent": "GamesInfo/1.0 (https://gamesinfo.local; contact@gamesinfo.local)",
        }
        response = requests.get(url, params=params, headers=headers, timeout=10)

        if response.status_code != 200:
            print("Erro na busca Wikidata: " + str(response.status_code))
            return []

        data = response.json()
        results = []

        for entity in data.get("search", []):
            qid = entity.get("id", "")
            name = entity.get("label", "")

            # Filtra apenas resultados que parecem ser jogos
            desc = entity.get("description", "")
            if not _is_video_game_entity(desc, name):
                continue

            results.append({
                "id": "wikidata_" + qid,
                "name": name,
                "slug": name.lower().replace(" ", "-"),
                "release_date": None,
                "developer": "",
                "publisher": "",
                "genre": "",
                "platforms": [],
                "franchise": "",
                "cover_url": "/static/images/placeholder.svg",
                "description": desc[:200] if desc else "",
                "source": "wikidata",
                "wikidata_qid": qid,
            })

        return results[:limit]

    except Exception as e:
        print("Erro na busca Wikidata: " + str(e))
    return []


def _is_video_game_entity(desc, name):
    """Verifica se uma entidade do Wikidata parece ser um video game."""
    keywords = [
        "video game", "videogame", "jogo eletronico", "jogo de video",
        "video-game", "jogo digital", "electronic game",
    ]
    text = (desc + " " + name).lower()
    return any(kw in text for kw in keywords)


def get_wikidata_game_details(qid):
    """Obtém detalhes de um jogo específico do Wikidata via SPARQL."""
    try:
        sparql_query = """
        SELECT ?prop ?propLabel ?value ?valueLabel WHERE {
          wd:%s ?prop ?value .
          SERVICE wikibase:label { bd:serviceParam wikibase:language "pt-br,en". }
        }
        LIMIT 50
        """ % qid

        url = Config.WIKIDATA_SPARQL_URL
        headers = {
            "Accept": "application/sparql-results+json",
            "User-Agent": "GamesInfo/1.0 (https://gamesinfo.local; contact@gamesinfo.local)",
        }
        response = requests.get(url, params={"query": sparql_query, "format": "json"},
                                headers=headers, timeout=15)

        if response.status_code != 200:
            return {}

        data = response.json()
        details = {}

        for binding in data.get("results", {}).get("bindings", []):
            prop_label = binding.get("propLabel", {}).get("value", "")
            value_label = binding.get("valueLabel", {}).get("value", "")
            value_raw = binding.get("value", {}).get("value", "")

            if prop_label == "developer":
                details["developer"] = value_label
            elif prop_label == "publisher":
                details["publisher"] = value_label
            elif prop_label == "genre":
                details["genre"] = value_label
            elif prop_label == "platform":
                if "platforms" not in details:
                    details["platforms"] = []
                details["platforms"].append(value_label)
            elif prop_label == "publication date" or prop_label == "publication date of edition":
                details["release_date"] = value_label
            elif prop_label == "series":
                details["franchise"] = value_label

        return details

    except Exception as e:
        print("Erro ao obter detalhes Wikidata: " + str(e))
    return {}


# ============================================================================
# IGDB INTEGRACAO
# ============================================================================

def _format_igdb_game(item):
    """Formata resultado da API IGDB para formato padrao."""
    platforms = item.get("platforms", [])
    genres = item.get("genres", [])

    return {
        "id": "igdb_" + str(item.get("id")),
        "name": item.get("name", "Desconhecido"),
        "slug": item.get("slug", ""),
        "release_date": item.get("first_release_date"),
        "developer": "",
        "publisher": item.get("involved_companies", [{}])[0].get("company", {}).get("name", "") if item.get("involved_companies") else "",
        "genre": ", ".join([g.get("name", "") for g in genres]) if genres else "",
        "platforms": [p.get("name", "") for p in platforms] if platforms else [],
        "franchise": item.get("franchise", {}).get("name", "") if item.get("franchise") else "",
        "cover_url": item.get("cover", {}).get("url", "/static/images/placeholder.svg").replace("t_thumb", "t_cover_big") if item.get("cover") else "/static/images/placeholder.svg",
        "description": item.get("summary", "")[:200] if item.get("summary") else "",
        "source": "igdb",
        "igdb_id": item.get("id"),
    }


def search_igdb_games(query, limit=10):
    """Busca jogos na API IGDB."""
    if not Config.IGDB_CLIENT_ID or not Config.IGDB_CLIENT_SECRET:
        return []

    try:
        # Primeiro obtem o token de acesso OAuth2
        auth_url = "https://id.twitch.tv/oauth2/token"
        auth_params = {
            "client_id": Config.IGDB_CLIENT_ID,
            "client_secret": Config.IGDB_CLIENT_SECRET,
            "grant_type": "client_credentials",
        }
        auth_response = requests.post(auth_url, params=auth_params, timeout=10)

        if auth_response.status_code != 200:
            print("Erro na autenticacao IGDB: " + str(auth_response.status_code))
            return []

        auth_data = auth_response.json()
        access_token = auth_data.get("access_token")

        if not access_token:
            print("Nenhum token de acesso obtido da IGDB")
            return []

        # Busca jogos usando a API IGDB
        url = "https://api.igdb.com/v4/games"
        headers = {
            "Client-ID": Config.IGDB_CLIENT_ID,
            "Authorization": "Bearer " + access_token,
            "Accept": "application/json",
        }

        # Constrói a query GraphQL da IGDB
        query_body = 'fields name, slug, first_release_date, involved_companies.company.name, genres.name, platforms.name, cover.url, summary; search "' + query + '"; limit ' + str(limit) + ';'

        response = requests.post(url, headers=headers, data=query_body, timeout=10)

        if response.status_code == 200:
            data = response.json()
            results = []
            for item in data:
                results.append(_format_igdb_game(item))
            return results
        else:
            print("Erro na busca IGDB: " + str(response.status_code))
            return []
    except Exception as e:
        print("Erro na busca IGDB: " + str(e))
    return []


# ============================================================================
# STEAM INTEGRACAO
# ============================================================================

def _format_steam_game(item):
    """Formata resultado da API Steam para formato padrao."""
    return {
        "id": "steam_" + str(item.get("appid", "")),
        "name": item.get("name", "Desconhecido"),
        "slug": item.get("name", "").lower().replace(" ", "-"),
        "release_date": item.get("release_date"),
        "developer": item.get("developer", ""),
        "publisher": item.get("publisher", ""),
        "genre": item.get("genre", ""),
        "platforms": item.get("platforms", ["PC"]),
        "franchise": "",
        "cover_url": item.get("header_image", "/static/images/placeholder.svg"),
        "description": item.get("short_description", "")[:200] if item.get("short_description") else "",
        "source": "steam",
        "steam_appid": item.get("appid", ""),
    }


def search_steam_games(query, limit=10):
    """Busca jogos na Steam Web API / Steam Store."""
    if not Config.STEAM_API_KEY:
        return []

    try:
        # Steam Store search endpoint
        url = "https://store.steampowered.com/api/storesearch/"
        params = {
            "term": query,
            "l": "portuguese",
            "cc": "br",
            "f": "games",
        }
        headers = {
            "User-Agent": "GamesInfo/1.0",
        }
        response = requests.get(url, params=params, headers=headers, timeout=10)

        if response.status_code != 200:
            print("Erro na busca Steam: " + str(response.status_code))
            return []

        data = response.json()
        results = []

        for item in data.get("items", [])[:limit]:
            appid = item.get("id", "")
            # Obtem detalhes adicionais via steam api se possivel
            details = _get_steam_app_details(appid)

            results.append({
                "id": "steam_" + str(appid),
                "name": item.get("name", "Desconhecido"),
                "slug": item.get("name", "").lower().replace(" ", "-"),
                "release_date": details.get("release_date", ""),
                "developer": details.get("developer", ""),
                "publisher": details.get("publisher", ""),
                "genre": details.get("genre", ""),
                "platforms": ["PC"],
                "franchise": "",
                "cover_url": item.get("tiny_image", "/static/images/placeholder.svg"),
                "description": details.get("short_description", "")[:200] if details.get("short_description") else "",
                "source": "steam",
                "steam_appid": appid,
            })

        return results

    except Exception as e:
        print("Erro na busca Steam: " + str(e))
    return []


def _get_steam_app_details(appid):
    """Obtém detalhes de um app da Steam via API."""
    try:
        url = "https://store.steampowered.com/api/appdetails"
        params = {
            "appids": appid,
            "cc": "br",
            "l": "portuguese",
        }
        response = requests.get(url, params=params, timeout=10)

        if response.status_code != 200:
            return {}

        data = response.json()
        app_data = data.get(str(appid), {})

        if not app_data.get("success"):
            return {}

        data_obj = app_data.get("data", {})
        return {
            "release_date": data_obj.get("release_date", {}).get("date", "") if data_obj.get("release_date") else "",
            "developer": ", ".join(data_obj.get("developers", [])),
            "publisher": ", ".join(data_obj.get("publishers", [])),
            "genre": ", ".join([g.get("description", "") for g in data_obj.get("genres", [])]),
            "short_description": data_obj.get("short_description", ""),
        }

    except Exception as e:
        print("Erro ao obter detalhes Steam: " + str(e))
    return {}


# ============================================================================
# BUSCA LOCAL
# ============================================================================

def search_local_games(query, limit=10):
    """Busca jogos no banco local baseado na consulta."""
    if not query or len(query) < Config.SEARCH_MIN_LENGTH:
        return []

    query_lower = query.lower()
    query_words = [w for w in query_lower.split() if w]
    results = []

    for game in LOCAL_GAMES_DB:
        name_lower = game["name"].lower()
        franchise_lower = (game.get("franchise") or "").lower()
        combined = name_lower + " " + franchise_lower

        # Verifica se todas as palavras da consulta estao presentes no nome ou franquia
        words_match = all(word in name_lower or word in franchise_lower for word in query_words)

        if words_match:
            score = 0
            if all(word in name_lower for word in query_words):
                score += 20
            if any(word in franchise_lower for word in query_words):
                score += 10
            if query_words and name_lower.startswith(query_words[0]):
                score += 10
            if query_lower in name_lower:
                score += 5
            results.append((score, game))

    results.sort(key=lambda x: x[0], reverse=True)
    return [game for _, game in results[:limit]]


# ============================================================================
# BUSCA PRINCIPAL COM DEDUPLICACAO
# ============================================================================

def search_games(query, limit=10):
    """Busca jogos usando todas as fontes disponiveis.

    Estrategia:
    1. Verifica cache primeiro
    2. Tenta API Wikidata (fonte principal)
    3. Tenta API IGDB (fonte secundaria)
    4. Tenta API Steam (fonte complementar)
    5. Complementa com banco local
    6. Remove duplicados por nome normalizado
    """
    query = sanitize_query(query)
    if len(query) < Config.SEARCH_MIN_LENGTH:
        return []

    # Verifica cache primeiro
    cached = _get_from_cache(query)
    if cached is not None:
        return cached

    all_results = []
    seen_names = set()

    # Busca em API Wikidata primeiro
    wikidata_results = search_wikidata_games(query, limit)
    for game in wikidata_results:
        name_key = game["name"].lower().strip()
        if name_key not in seen_names:
            seen_names.add(name_key)
            all_results.append(game)

    # Busca em API IGDB
    igdb_results = search_igdb_games(query, limit)
    for game in igdb_results:
        name_key = game["name"].lower().strip()
        if name_key not in seen_names:
            seen_names.add(name_key)
            all_results.append(game)

    # Busca em API Steam
    steam_results = search_steam_games(query, limit)
    for game in steam_results:
        name_key = game["name"].lower().strip()
        if name_key not in seen_names:
            seen_names.add(name_key)
            all_results.append(game)

    # Complementa com banco local
    local_results = search_local_games(query, limit)
    for game in local_results:
        name_key = game["name"].lower().strip()
        if name_key not in seen_names:
            seen_names.add(name_key)
            all_results.append(game)

    _search_cache[query.lower().strip()] = (all_results, time.time())

    return all_results[:limit]


def get_game_by_id(game_id):
    """Obtém um jogo pelo ID (apenas jogos locais)."""
    if game_id.startswith("wikidata_"):
        qid = game_id.replace("wikidata_", "")
        details = get_wikidata_game_details(qid)
        if details:
            return {
                "id": game_id,
                "name": details.get("name", "Desconhecido"),
                "slug": details.get("name", "desconhecido").lower().replace(" ", "-"),
                "release_date": details.get("release_date"),
                "developer": details.get("developer", ""),
                "publisher": details.get("publisher", ""),
                "genre": details.get("genre", ""),
                "platforms": details.get("platforms", []),
                "franchise": details.get("franchise", ""),
                "cover_url": "/static/images/placeholder.svg",
                "description": "",
                "source": "wikidata",
                "wikidata_qid": qid,
            }
        return None
    if game_id.startswith("igdb_"):
        return None
    if game_id.startswith("steam_"):
        return None
    for game in LOCAL_GAMES_DB:
        if game["id"] == game_id:
            return game
    return None
