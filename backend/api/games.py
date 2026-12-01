# -*- coding: utf-8 -*-
"""API de jogos - pesquisa e informacoes."""

from flask import Blueprint, request, jsonify
from backend.services.search_service import search_games, get_game_by_id
from backend.services.info_service import get_game_info, merge_game_info
from backend.database import get_connection
from datetime import datetime
import json

games_bp = Blueprint("games", __name__)


def _get_default_user_id():
    conn = get_connection()
    user = conn.execute("SELECT id FROM users LIMIT 1").fetchone()
    conn.close()
    return user["id"] if user else None


@games_bp.route("/search", methods=["GET"])
def search():
    query = request.args.get("q", "").strip()
    limit = request.args.get("limit", 10, type=int)

    from config import Config
    if len(query) < Config.SEARCH_MIN_LENGTH:
        return jsonify({"results": [], "message": "Digite pelo menos 2 caracteres"})

    try:
        results = search_games(query, limit=limit)
        return jsonify({
            "results": results,
            "query": query,
            "total": len(results),
            "message": None if results else "Nenhum jogo encontrado",
        })
    except Exception as e:
        return jsonify({"error": "Erro na busca: " + str(e)}), 500


@games_bp.route("/games/<int:game_id>", methods=["GET"])
def get_game(game_id):
    user_id = _get_default_user_id()
    if not user_id:
        return jsonify({"error": "Usuario nao encontrado"}), 404

    conn = get_connection()
    game = conn.execute(
        "SELECT * FROM games WHERE id = ? AND user_id = ?", (game_id, user_id)
    ).fetchone()
    conn.close()

    if not game:
        return jsonify({"error": "Jogo nao encontrado na biblioteca"}), 404

    return jsonify(dict(game))


@games_bp.route("/games/<int:game_id>/info", methods=["POST"])
def fetch_game_info(game_id):
    user_id = _get_default_user_id()
    if not user_id:
        return jsonify({"error": "Usuario nao encontrado"}), 404

    data = request.get_json(silent=True) or {}
    external_id = data.get("external_id", "")
    source = data.get("source", "local")

    if not external_id:
        return jsonify({"error": "external_id e obrigatorio"}), 400

    try:
        info = get_game_info(external_id, source=source)
        if not info:
            return jsonify({"error": "Nao foi possivel obter informacoes do jogo"}), 404

        conn = get_connection()
        existing = conn.execute(
            "SELECT * FROM games WHERE id = ? AND user_id = ?", (game_id, user_id)
        ).fetchone()

        if existing:
            existing_dict = dict(existing)
            existing_source_info = {}
            if existing_dict.get("source_info"):
                try:
                    existing_source_info = json.loads(existing_dict["source_info"])
                except Exception:
                    existing_source_info = {}

            merged = merge_game_info(existing_source_info, info.get("source_info", {}))

            conn.execute("""
                UPDATE games SET
                    name = COALESCE(?, name),
                    description = COALESCE(?, description),
                    release_date = COALESCE(?, release_date),
                    developer = COALESCE(?, developer),
                    publisher = COALESCE(?, publisher),
                    genre = COALESCE(?, genre),
                    platforms = COALESCE(?, platforms),
                    franchise = COALESCE(?, franchise),
                    official_site = COALESCE(?, official_site),
                    trailer_url = COALESCE(?, trailer_url),
                    cover_url = COALESCE(?, cover_url),
                    source_info = ?,
                    last_updated = ?
                WHERE id = ? AND user_id = ?
            """, (
                info.get("name"),
                info.get("description"),
                info.get("release_date"),
                info.get("developer"),
                info.get("publisher"),
                info.get("genre"),
                info.get("platforms"),
                info.get("franchise"),
                info.get("official_site"),
                info.get("trailer_url"),
                info.get("cover_url"),
                json.dumps(merged, ensure_ascii=False),
                datetime.now().isoformat(),
                game_id, user_id,
            ))
        else:
            conn.execute("""
                INSERT INTO games
                    (user_id, external_id, slug, name, description, release_date,
                     developer, publisher, genre, platforms, franchise,
                     official_site, trailer_url, cover_url, source_info, last_updated)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                user_id,
                external_id,
                info.get("slug", ""),
                info.get("name"),
                info.get("description"),
                info.get("release_date"),
                info.get("developer"),
                info.get("publisher"),
                info.get("genre"),
                info.get("platforms"),
                info.get("franchise"),
                info.get("official_site"),
                info.get("trailer_url"),
                info.get("cover_url"),
                json.dumps(info.get("source_info", {}), ensure_ascii=False),
                datetime.now().isoformat(),
            ))

        conn.commit()
        updated = conn.execute(
            "SELECT * FROM games WHERE id = ? AND user_id = ?", (game_id, user_id)
        ).fetchone()
        conn.close()

        return jsonify({
            "message": "Informacoes atualizadas com sucesso",
            "game": dict(updated),
        })

    except Exception as e:
        return jsonify({"error": "Erro ao buscar informacoes: " + str(e)}), 500
