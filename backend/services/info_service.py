# -*- coding: utf-8 -*-
"""Servico de informacoes detalhadas de jogos."""

from datetime import datetime
from backend.services.search_service import LOCAL_GAMES_DB, search_rawg_games
from config import Config


def get_game_info(game_id, source="local"):
    if source == "local":
        for game in LOCAL_GAMES_DB:
            if game["id"] == game_id:
                return _format_game_info(game, source="local")
        return None

    if source == "rawg" and game_id.startswith("rawg_"):
        rawg_id = game_id.replace("rawg_", "")
        return _fetch_rawg_game_details(rawg_id)

    return None


def _format_game_info(game, source="local"):
    return {
        "id": game["id"],
        "name": game.get("name", "Desconhecido"),
        "slug": game.get("slug", ""),
        "description": game.get("description", ""),
        "release_date": game.get("release_date"),
        "developer": game.get("developer", ""),
        "publisher": game.get("publisher", ""),
        "genre": game.get("genre", ""),
        "platforms": game.get("platforms", []),
        "franchise": game.get("franchise", ""),
        "official_site": "",
        "trailer_url": "",
        "cover_url": game.get("cover_url", "/static/images/placeholder.svg"),
        "source_info": {
            "source": source,
            "last_updated": datetime.now().isoformat(),
            "note": "Informacoes obtidas de fonte local (fallback).",
        },
    }


def _fetch_rawg_game_details(rawg_id):
    import requests

    if not Config.RAWG_API_KEY:
        return None

    try:
        url = "https://api.rawg.io/api/games/" + rawg_id
        params = {"key": Config.RAWG_API_KEY}
        response = requests.get(url, params=params, timeout=10)
        if response.status_code == 200:
            data = response.json()
            return {
                "id": "rawg_" + str(data.get("id")),
                "name": data.get("name", "Desconhecido"),
                "slug": data.get("slug", ""),
                "description": data.get("description_raw", "") or "",
                "release_date": data.get("released"),
                "developer": ", ".join([d.get("name", "") for d in data.get("developers", [])]),
                "publisher": ", ".join([p.get("name", "") for p in data.get("publishers", [])]),
                "genre": ", ".join([g.get("name", "") for g in data.get("genres", [])]),
                "platforms": [p.get("platform", {}).get("name", "") for p in data.get("platforms", [])],
                "franchise": data.get("slug", ""),
                "official_site": data.get("website", ""),
                "trailer_url": "",
                "cover_url": data.get("background_image", "/static/images/placeholder.svg"),
                "source_info": {
                    "source": "rawg",
                    "rawg_id": data.get("id"),
                    "last_updated": datetime.now().isoformat(),
                    "note": "Informacoes obtidas da API RAWG.",
                },
            }
    except Exception as e:
        print("Erro ao buscar detalhes RAWG: " + str(e))
    return None


def merge_game_info(existing_info, new_info):
    merged = dict(existing_info) if existing_info else {}

    for key, value in new_info.items():
        if key == "id":
            continue
        if value and (not merged.get(key) or key in ("cover_url", "source_info")):
            merged[key] = value

    if "source_info" in new_info:
        merged["source_info"] = new_info["source_info"]
    merged["last_updated"] = datetime.now().isoformat()

    return merged
