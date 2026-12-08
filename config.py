# -*- coding: utf-8 -*-
"""Configuracoes do GamesInfo."""

import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    """Configuracao base."""
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-secret-key-change-in-production")
    DEBUG = os.environ.get("FLASK_DEBUG", "1") == "1"
    DATABASE_PATH = os.environ.get(
        "DATABASE_PATH",
        os.path.join(os.path.dirname(os.path.abspath(__file__)), "database", "gamesinfo.db"),
    )
    RAWG_API_KEY = os.environ.get("RAWG_API_KEY", None)
    IGDB_CLIENT_ID = os.environ.get("IGDB_CLIENT_ID", None)
    IGDB_CLIENT_SECRET = os.environ.get("IGDB_CLIENT_SECRET", None)
    THEGAMESDB_API_KEY = os.environ.get("THEGAMESDB_API_KEY", None)
    STEAM_API_KEY = os.environ.get("STEAM_API_KEY", None)

    # Wikidata nao requer chave de API
    WIKIDATA_API_URL = "https://www.wikidata.org/w/api.php"
    WIKIDATA_SPARQL_URL = "https://query.wikidata.org/sparql"

    STEAM_STORE_API_URL = "https://store.steampowered.com/api"

    SEARCH_DEBOUNCE_MS = 300
    SEARCH_MIN_LENGTH = 2
    SEARCH_MAX_RESULTS = 10

    DEFAULT_ACHIEVEMENT_WEIGHT = 50
    DEFAULT_BOSS_WEIGHT = 50

    CACHE_ENABLED = True
    CACHE_TTL_SECONDS = 86400


class DevelopmentConfig(Config):
    DEBUG = True


class ProductionConfig(Config):
    DEBUG = False


config_by_name = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
    "default": DevelopmentConfig,
}
