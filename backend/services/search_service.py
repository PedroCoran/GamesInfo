# -*- coding: utf-8 -*-
"""Servico de pesquisa de jogos do GamesInfo.

Integra tres fontes de dados para pesquisa inteligente de jogos:
1. RAWG API - Fonte secundaria
2. IGDB API - Fonte principal
3. TheGamesDB API - Fonte complementar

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
            # Pontuacao maior se todas as palavras estiverem no nome
            if all(word in name_lower for word in query_words):
                score += 20
            # Pontuacao se alguma palavra estiver na franquia
            if any(word in franchise_lower for word in query_words):
                score += 10
            # Pontuacao se o nome comecar com a primeira palavra
            if query_words and name_lower.startswith(query_words[0]):
                score += 10
            # Pontuacao se a consulta completa estiver no nome
            if query_lower in name_lower:
                score += 5
            results.append((score, game))

    results.sort(key=lambda x: x[0], reverse=True)
    return [game for _, game in results[:limit]]


def _format_rawg_game(item):
    """Formata resultado da API RAWG para formato padrao."""
    return {
        "id": "rawg_" + str(item.get("id")),
        "name": item.get("name", "Desconhecido"),
        "slug": item.get("slug", ""),
        "release_date": item.get("released"),
        "developer": ", ".join([d.get("name", "") for d in item.get("developers", [])]),
        "publisher": ", ".join([p.get("name", "") for p in item.get("publishers", [])]),
        "genre": ", ".join([g.get("name", "") for g in item.get("genres", [])]),
        "platforms": [p.get("platform", {}).get("name", "") for p in item.get("platforms", [])],
        "franchise": item.get("slug", ""),
        "cover_url": item.get("background_image", "/static/images/placeholder.svg"),
        "description": item.get("description_raw", "")[:200] if item.get("description_raw") else "",
        "source": "rawg",
        "rawg_id": item.get("id"),
    }


def search_rawg_games(query, limit=10):
    """Busca jogos na API RAWG."""
    if not Config.RAWG_API_KEY:
        return []

    try:
        url = "https://api.rawg.io/api/games"
        params = {
            "key": Config.RAWG_API_KEY,
            "search": query,
            "page_size": limit,
        }
        response = requests.get(url, params=params, timeout=10)
        if response.status_code == 200:
            data = response.json()
            results = []
            for item in data.get("results", []):
                results.append(_format_rawg_game(item))
            return results
    except Exception as e:
        print("Erro na busca RAWG: " + str(e))
    return []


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


def _format_thegamesdb_game(item):
    """Formata resultado da API TheGamesDB para formato padrao."""
    return {
        "id": "tgdb_" + str(item.get("id")),
        "name": item.get("game_name", "Desconhecido"),
        "slug": item.get("slug", ""),
        "release_date": item.get("release_date"),
        "developer": item.get("developers", [{}])[0].get("name", "") if item.get("developers") else "",
        "publisher": item.get("publishers", [{}])[0].get("name", "") if item.get("publishers") else "",
        "genre": item.get("genre", ""),
        "platforms": [p.get("name", "") for p in item.get("platforms", [])] if item.get("platforms") else [],
        "franchise": "",
        "cover_url": item.get("box_art", {}).get("filename", "/static/images/placeholder.svg") if item.get("box_art") else "/static/images/placeholder.svg",
        "description": item.get("overview", "")[:200] if item.get("overview") else "",
        "source": "thegamesdb",
        "thegamesdb_id": item.get("id"),
    }


def search_thegamesdb_games(query, limit=10):
    """Busca jogos na API TheGamesDB."""
    if not Config.THEGAMESDB_API_KEY:
        return []

    try:
        url = "https://api.thegamesdb.net/games"
        headers = {
            "apikey": Config.THEGAMESDB_API_KEY,
            "Content-Type": "application/json",
        }
        params = {
            "name": query,
            "limit": limit,
        }
        response = requests.get(url, headers=headers, params=params, timeout=10)

        if response.status_code == 200:
            data = response.json()
            results = []
            for item in data.get("games", []):
                results.append(_format_thegamesdb_game(item))
            return results
        else:
            print("Erro na busca TheGamesDB: " + str(response.status_code))
            return []
    except Exception as e:
        print("Erro na busca TheGamesDB: " + str(e))
    return []


def search_games(query, limit=10):
    """Busca jogos usando todas as fontes disponiveis.

    Estrategia:
    1. Verifica cache primeiro
    2. Tenta API RAWG (fonte principal)
    3. Tenta API IGDB (fonte secundaria)
    4. Tenta API TheGamesDB (fonte complementar)
    5. Complementa com banco local
    6. Remove duplicados por nome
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

    # Busca em API RAWG primeiro
    external_results = search_rawg_games(query, limit)
    for game in external_results:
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

    # Busca em API TheGamesDB
    tgdb_results = search_thegamesdb_games(query, limit)
    for game in tgdb_results:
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
    if game_id.startswith("rawg_"):
        return None
    if game_id.startswith("igdb_"):
        return None
    if game_id.startswith("tgdb_"):
        return None
    for game in LOCAL_GAMES_DB:
        if game["id"] == game_id:
            return game
    return None