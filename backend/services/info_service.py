# -*- coding: utf-8 -*-
"""Servico de informacoes detalhadas de jogos."""

from datetime import datetime
from backend.services.search_service import (
    LOCAL_GAMES_DB,
    get_wikidata_game_details,
    _get_steam_app_details,
)


def get_game_info(game_id, source="local"):
    if source == "local":
        for game in LOCAL_GAMES_DB:
            if game["id"] == game_id:
                return _format_game_info(game, source="local")
        return None

    if source == "wikidata" and game_id.startswith("wikidata_"):
        qid = game_id.replace("wikidata_", "")
        details = get_wikidata_game_details(qid)
        if details:
            return {
                "id": game_id,
                "name": details.get("name", "Desconhecido"),
                "slug": details.get("name", "desconhecido").lower().replace(" ", "-"),
                "description": "",
                "release_date": details.get("release_date"),
                "developer": details.get("developer", ""),
                "publisher": details.get("publisher", ""),
                "genre": details.get("genre", ""),
                "platforms": details.get("platforms", []),
                "franchise": details.get("franchise", ""),
                "official_site": "",
                "trailer_url": "",
                "cover_url": "/static/images/placeholder.svg",
                "source_info": {
                    "source": "wikidata",
                    "wikidata_qid": qid,
                    "last_updated": datetime.now().isoformat(),
                    "note": "Informacoes obtidas da API Wikidata.",
                },
            }
        return None

    if source == "steam" and game_id.startswith("steam_"):
        appid = game_id.replace("steam_", "")
        details = _get_steam_app_details(appid)
        if details:
            return {
                "id": game_id,
                "name": details.get("name", "Desconhecido"),
                "slug": details.get("name", "desconhecido").lower().replace(" ", "-"),
                "description": details.get("short_description", "") or "",
                "release_date": details.get("release_date", ""),
                "developer": details.get("developer", ""),
                "publisher": details.get("publisher", ""),
                "genre": details.get("genre", ""),
                "platforms": ["PC"],
                "franchise": "",
                "official_site": "",
                "trailer_url": "",
                "cover_url": "/static/images/placeholder.svg",
                "source_info": {
                    "source": "steam",
                    "steam_appid": appid,
                    "last_updated": datetime.now().isoformat(),
                    "note": "Informacoes obtidas da API Steam Store.",
                },
            }
        return None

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
