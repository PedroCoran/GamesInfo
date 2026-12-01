# -*- coding: utf-8 -*-
"""API de biblioteca pessoal de jogos."""

from flask import Blueprint, request, jsonify
from backend.database import get_connection
from datetime import datetime
import json

library_bp = Blueprint("library", __name__)


def _get_default_user_id():
    conn = get_connection()
    user = conn.execute("SELECT id FROM users LIMIT 1").fetchone()
    conn.close()
    return user["id"] if user else None


@library_bp.route("/library", methods=["GET"])
def get_library():
    user_id = _get_default_user_id()
    if not user_id:
        return jsonify({"error": "Usuario nao encontrado"}), 404

    conn = get_connection()
    games = conn.execute("""
        SELECT g.*,
               (SELECT COUNT(*) FROM achievements a WHERE a.game_id = g.id AND a.is_completed = 1) as achievements_completed,
               (SELECT COUNT(*) FROM achievements a WHERE a.game_id = g.id) as achievements_total,
               (SELECT COUNT(*) FROM bosses b WHERE b.game_id = g.id AND b.is_defeated = 1) as bosses_defeated,
               (SELECT COUNT(*) FROM bosses b WHERE b.game_id = g.id) as bosses_total
        FROM games g
        WHERE g.user_id = ?
        ORDER BY g.created_at DESC
    """, (user_id,)).fetchall()
    conn.close()

    result = []
    for g in games:
        item = dict(g)
        if item.get("platforms"):
            try:
                item["platforms"] = json.loads(item["platforms"]) if item["platforms"].startswith("[") else [item["platforms"]]
            except Exception:
                item["platforms"] = [item["platforms"]]
        if item.get("source_info"):
            try:
                item["source_info"] = json.loads(item["source_info"])
            except Exception:
                item["source_info"] = {}
        result.append(item)

    return jsonify({"games": result, "total": len(result)})


@library_bp.route("/library", methods=["POST"])
def add_to_library():
    user_id = _get_default_user_id()
    if not user_id:
        return jsonify({"error": "Usuario nao encontrado"}), 404

    data = request.get_json(silent=True) or {}
    external_id = data.get("external_id", "")
    name = data.get("name", "").strip()

    if not name:
        return jsonify({"error": "Nome do jogo e obrigatorio"}), 400

    conn = get_connection()

    existing = conn.execute(
        "SELECT id FROM games WHERE user_id = ? AND external_id = ?",
        (user_id, external_id)
    ).fetchone()
    if existing:
        conn.close()
        return jsonify({"error": "Jogo ja esta na biblioteca", "game_id": existing["id"]}), 409

    try:
        cursor = conn.execute("""
            INSERT INTO games
                (user_id, external_id, slug, name, description, release_date,
                 developer, publisher, genre, platforms, franchise,
                 official_site, trailer_url, cover_url, source_info, last_updated)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            user_id,
            external_id,
            data.get("slug", ""),
            name,
            data.get("description", ""),
            data.get("release_date"),
            data.get("developer", ""),
            data.get("publisher", ""),
            data.get("genre", ""),
            json.dumps(data.get("platforms", []), ensure_ascii=False),
            data.get("franchise", ""),
            data.get("official_site", ""),
            data.get("trailer_url", ""),
            data.get("cover_url", "/static/images/placeholder.svg"),
            json.dumps({"source": data.get("source", "local"), "last_updated": datetime.now().isoformat()}, ensure_ascii=False),
            datetime.now().isoformat(),
        ))
        game_id = cursor.lastrowid

        conn.execute(
            "INSERT INTO game_notes (game_id, content) VALUES (?, ?)",
            (game_id, "")
        )

        conn.commit()
        conn.close()

        return jsonify({
            "message": "Jogo adicionado a biblioteca",
            "game_id": game_id,
        }), 201

    except Exception as e:
        conn.close()
        return jsonify({"error": "Erro ao adicionar jogo: " + str(e)}), 500


@library_bp.route("/library/<int:game_id>", methods=["DELETE"])
def remove_from_library(game_id):
    user_id = _get_default_user_id()
    if not user_id:
        return jsonify({"error": "Usuario nao encontrado"}), 404

    conn = get_connection()
    game = conn.execute(
        "SELECT id FROM games WHERE id = ? AND user_id = ?", (game_id, user_id)
    ).fetchone()

    if not game:
        conn.close()
        return jsonify({"error": "Jogo nao encontrado"}), 404

    try:
        conn.execute("DELETE FROM games WHERE id = ? AND user_id = ?", (game_id, user_id))
        conn.commit()
        conn.close()
        return jsonify({"message": "Jogo removido da biblioteca"})
    except Exception as e:
        conn.close()
        return jsonify({"error": "Erro ao remover jogo: " + str(e)}), 500
