# -*- coding: utf-8 -*-
"""API de chefes de jogos."""

from flask import Blueprint, request, jsonify
from backend.database import get_connection
from datetime import datetime

bosses_bp = Blueprint("bosses", __name__)


def _get_default_user_id():
    conn = get_connection()
    user = conn.execute("SELECT id FROM users LIMIT 1").fetchone()
    conn.close()
    return user["id"] if user else None


@bosses_bp.route("/games/<int:game_id>/bosses", methods=["GET"])
def get_bosses(game_id):
    user_id = _get_default_user_id()
    if not user_id:
        return jsonify({"error": "Usuario nao encontrado"}), 404

    conn = get_connection()
    game = conn.execute(
        "SELECT id FROM games WHERE id = ? AND user_id = ?", (game_id, user_id)
    ).fetchone()
    if not game:
        conn.close()
        return jsonify({"error": "Jogo nao encontrado na biblioteca"}), 404

    filter_type = request.args.get("filter", "all")

    query = "SELECT * FROM bosses WHERE game_id = ?"
    params = [game_id]

    if filter_type == "defeated":
        query += " AND is_defeated = 1"
    elif filter_type == "undefeated":
        query += " AND is_defeated = 0"

    query += " ORDER BY created_at ASC"

    bosses = conn.execute(query, params).fetchall()
    conn.close()

    total = len(bosses)
    defeated = sum(1 for b in bosses if b["is_defeated"])

    return jsonify({
        "bosses": [dict(b) for b in bosses],
        "total": total,
        "defeated": defeated,
        "remaining": total - defeated,
    })


@bosses_bp.route("/games/<int:game_id>/bosses", methods=["POST"])
def add_boss(game_id):
    user_id = _get_default_user_id()
    if not user_id:
        return jsonify({"error": "Usuario nao encontrado"}), 404

    data = request.get_json(silent=True) or {}
    name = data.get("name", "").strip()

    if not name:
        return jsonify({"error": "Nome do chefe e obrigatorio"}), 400

    conn = get_connection()
    game = conn.execute(
        "SELECT id FROM games WHERE id = ? AND user_id = ?", (game_id, user_id)
    ).fetchone()
    if not game:
        conn.close()
        return jsonify({"error": "Jogo nao encontrado na biblioteca"}), 404

    try:
        conn.execute("""
            INSERT INTO bosses (game_id, name, description, image_url, is_defeated, notes, created_at)
            VALUES (?, ?, ?, ?, 0, ?, ?)
        """, (
            game_id,
            name,
            data.get("description", ""),
            data.get("image_url", ""),
            data.get("notes", ""),
            datetime.now().isoformat(),
        ))
        conn.commit()
        conn.close()
        return jsonify({"message": "Chefe adicionado"}), 201
    except Exception as e:
        conn.close()
        return jsonify({"error": "Erro ao adicionar chefe: " + str(e)}), 500


@bosses_bp.route("/bosses/<int:boss_id>", methods=["PUT"])
def toggle_boss(boss_id):
    user_id = _get_default_user_id()
    if not user_id:
        return jsonify({"error": "Usuario nao encontrado"}), 404

    data = request.get_json(silent=True) or {}
    is_defeated = data.get("is_defeated", 1)

    conn = get_connection()
    boss = conn.execute("""
        SELECT b.id, b.game_id, b.is_defeated, b.defeated_at
        FROM bosses b
        JOIN games g ON b.game_id = g.id
        WHERE b.id = ? AND g.user_id = ?
    """, (boss_id, user_id)).fetchone()

    if not boss:
        conn.close()
        return jsonify({"error": "Chefe nao encontrado"}), 404

    old_defeated = boss["is_defeated"]
    now = datetime.now().isoformat()

    try:
        defeated_at = now if is_defeated and not old_defeated else None
        if is_defeated and old_defeated:
            defeated_at = boss.get("defeated_at")

        conn.execute("""
            UPDATE bosses
            SET is_defeated = ?, defeated_at = ?
            WHERE id = ?
        """, (1 if is_defeated else 0, defeated_at, boss_id))
        conn.commit()
        conn.close()

        return jsonify({
            "message": "Estado do chefe atualizado",
            "is_defeated": 1 if is_defeated else 0,
        })
    except Exception as e:
        conn.close()
        return jsonify({"error": "Erro ao atualizar chefe: " + str(e)}), 500


@bosses_bp.route("/bosses/<int:boss_id>", methods=["DELETE"])
def delete_boss(boss_id):
    user_id = _get_default_user_id()
    if not user_id:
        return jsonify({"error": "Usuario nao encontrado"}), 404

    conn = get_connection()
    boss = conn.execute("""
        SELECT b.id FROM bosses b
        JOIN games g ON b.game_id = g.id
        WHERE b.id = ? AND g.user_id = ?
    """, (boss_id, user_id)).fetchone()

    if not boss:
        conn.close()
        return jsonify({"error": "Chefe nao encontrado"}), 404

    try:
        conn.execute("DELETE FROM bosses WHERE id = ?", (boss_id,))
        conn.commit()
        conn.close()
        return jsonify({"message": "Chefe excluido"})
    except Exception as e:
        conn.close()
        return jsonify({"error": "Erro ao excluir chefe: " + str(e)}), 500
