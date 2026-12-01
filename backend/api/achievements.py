# -*- coding: utf-8 -*-
"""API de conquistas de jogos."""

from flask import Blueprint, request, jsonify
from backend.database import get_connection
from datetime import datetime

achievements_bp = Blueprint("achievements", __name__)


def _get_default_user_id():
    conn = get_connection()
    user = conn.execute("SELECT id FROM users LIMIT 1").fetchone()
    conn.close()
    return user["id"] if user else None


@achievements_bp.route("/games/<int:game_id>/achievements", methods=["GET"])
def get_achievements(game_id):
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

    query = "SELECT * FROM achievements WHERE game_id = ?"
    params = [game_id]

    if filter_type == "completed":
        query += " AND is_completed = 1"
    elif filter_type == "pending":
        query += " AND is_completed = 0"

    query += " ORDER BY created_at ASC"

    achievements = conn.execute(query, params).fetchall()
    conn.close()

    total = len(achievements)
    completed = sum(1 for a in achievements if a["is_completed"])

    return jsonify({
        "achievements": [dict(a) for a in achievements],
        "total": total,
        "completed": completed,
        "pending": total - completed,
    })


@achievements_bp.route("/games/<int:game_id>/achievements", methods=["POST"])
def add_achievement(game_id):
    user_id = _get_default_user_id()
    if not user_id:
        return jsonify({"error": "Usuario nao encontrado"}), 404

    data = request.get_json(silent=True) or {}
    name = data.get("name", "").strip()

    if not name:
        return jsonify({"error": "Nome da conquista e obrigatorio"}), 400

    conn = get_connection()
    game = conn.execute(
        "SELECT id FROM games WHERE id = ? AND user_id = ?", (game_id, user_id)
    ).fetchone()
    if not game:
        conn.close()
        return jsonify({"error": "Jogo nao encontrado na biblioteca"}), 404

    try:
        conn.execute("""
            INSERT INTO achievements (game_id, name, description, icon_url, is_completed, created_at)
            VALUES (?, ?, ?, ?, 0, ?)
        """, (
            game_id,
            name,
            data.get("description", ""),
            data.get("icon_url", ""),
            datetime.now().isoformat(),
        ))
        conn.commit()
        conn.close()
        return jsonify({"message": "Conquista adicionada"}), 201
    except Exception as e:
        conn.close()
        return jsonify({"error": "Erro ao adicionar conquista: " + str(e)}), 500


@achievements_bp.route("/achievements/<int:achievement_id>", methods=["PUT"])
def toggle_achievement(achievement_id):
    user_id = _get_default_user_id()
    if not user_id:
        return jsonify({"error": "Usuario nao encontrado"}), 404

    data = request.get_json(silent=True) or {}
    is_completed = data.get("is_completed", 1)

    conn = get_connection()
    achievement = conn.execute("""
        SELECT a.id, a.game_id, a.is_completed, a.completed_at
        FROM achievements a
        JOIN games g ON a.game_id = g.id
        WHERE a.id = ? AND g.user_id = ?
    """, (achievement_id, user_id)).fetchone()

    if not achievement:
        conn.close()
        return jsonify({"error": "Conquista nao encontrada"}), 404

    old_completed = achievement["is_completed"]
    now = datetime.now().isoformat()

    try:
        completed_at = now if is_completed and not old_completed else None
        if is_completed and old_completed:
            completed_at = achievement["completed_at"]

        conn.execute("""
            UPDATE achievements
            SET is_completed = ?, completed_at = ?
            WHERE id = ?
        """, (1 if is_completed else 0, completed_at, achievement_id))
        conn.commit()
        conn.close()

        return jsonify({
            "message": "Estado da conquista atualizado",
            "is_completed": 1 if is_completed else 0,
        })
    except Exception as e:
        conn.close()
        return jsonify({"error": "Erro ao atualizar conquista: " + str(e)}), 500


@achievements_bp.route("/achievements/<int:achievement_id>", methods=["DELETE"])
def delete_achievement(achievement_id):
    user_id = _get_default_user_id()
    if not user_id:
        return jsonify({"error": "Usuario nao encontrado"}), 404

    conn = get_connection()
    achievement = conn.execute("""
        SELECT a.id FROM achievements a
        JOIN games g ON a.game_id = g.id
        WHERE a.id = ? AND g.user_id = ?
    """, (achievement_id, user_id)).fetchone()

    if not achievement:
        conn.close()
        return jsonify({"error": "Conquista nao encontrada"}), 404

    try:
        conn.execute("DELETE FROM achievements WHERE id = ?", (achievement_id,))
        conn.commit()
        conn.close()
        return jsonify({"message": "Conquista excluida"})
    except Exception as e:
        conn.close()
        return jsonify({"error": "Erro ao excluir conquista: " + str(e)}), 500
