# -*- coding: utf-8 -*-
"""Servico de pesquisa de jogos do GamesInfo."""

import requests
import re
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


def sanitize_query(query):
    if not query:
        return ""
    query = re.sub(r"[<>\\\"';]", "", query)
    return query.strip()


def search_local_games(query, limit=10):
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


def search_rawg_games(query, limit=10):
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
                results.append({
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
                })
            return results
    except Exception as e:
        print("Erro na busca RAWG: " + str(e))
    return []


def search_games(query, limit=10):
    query = sanitize_query(query)
    if len(query) < Config.SEARCH_MIN_LENGTH:
        return []

    all_results = []
    seen_names = set()

    # Busca local primeiro
    local_results = search_local_games(query, limit)
    for game in local_results:
        name_key = game["name"].lower().strip()
        if name_key not in seen_names:
            seen_names.add(name_key)
            all_results.append(game)

    # Busca na API RAWG se disponível
    external_results = search_rawg_games(query, limit)
    for game in external_results:
        name_key = game["name"].lower().strip()
        if name_key not in seen_names:
            seen_names.add(name_key)
            all_results.append(game)

    return all_results[:limit]


def get_game_by_id(game_id):
    if game_id.startswith("rawg_"):
        return None
    for game in LOCAL_GAMES_DB:
        if game["id"] == game_id:
            return game
    return None
