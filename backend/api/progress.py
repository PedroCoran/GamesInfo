# -*- coding: utf-8 -*-
"""API de calculo de progresso de conclusao (sem sistema de contas)."""

from flask import Blueprint, request, jsonify
from backend.database import get_connection, backup_db
from datetime import datetime
import os
import json

progress_bp = Blueprint("progress", __name__)

# ID do usuario anonimo padrao (nao ha mais sistema de contas)
DEFAULT_USER_ID = 1


def get_current_user_id():
    """Retorna o ID do usuario anonimo padrao."""
    return DEFAULT_USER_ID


def require_auth(f):
    """Decorator mantido para compatibilidade - nao exige autenticacao."""
    from functools import wraps

    @wraps(f)
    def decorated(*args, **kwargs):
        return f(*args, **kwargs)

    return decorated


@progress_bp.route("/games/<int:game_id>/progress", methods=["GET"])
@require_auth
def get_progress(game_id):
    """Calcula e retorna o progresso de conclusao de um jogo."""
    user_id = get_current_user_id()

    achievement_weight = request.args.get("achievement_weight", 50, type=float)
    boss_weight = request.args.get("boss_weight", 50, type=float)

    conn = get_connection()
    game = conn.execute(
        "SELECT id, achievement_weight, boss_weight FROM games WHERE id = ? AND user_id = ?",
        (game_id, user_id),
    ).fetchone()

    if not game:
        conn.close()
        return jsonify({"error": "Jogo nao encontrado na biblioteca"}), 404

    aw = game["achievement_weight"] if game["achievement_weight"] is not None else achievement_weight
    bw = game["boss_weight"] if game["boss_weight"] is not None else boss_weight

    achievements = conn.execute(
        "SELECT COUNT(*) as total, SUM(is_completed) as completed FROM achievements WHERE game_id = ?",
        (game_id,)
    ).fetchone()

    bosses = conn.execute(
        "SELECT COUNT(*) as total, SUM(is_defeated) as defeated FROM bosses WHERE game_id = ?",
        (game_id,)
    ).fetchone()

    notes = conn.execute(
        "SELECT content FROM game_notes WHERE game_id = ?", (game_id,)
    ).fetchone()

    conn.close()

    total_achievements = achievements["total"] or 0
    completed_achievements = achievements["completed"] or 0
    total_bosses = bosses["total"] or 0
    defeated_bosses = bosses["defeated"] or 0

    has_achievements = total_achievements > 0
    has_bosses = total_bosses > 0

    achievement_pct = (completed_achievements / total_achievements * 100) if has_achievements else 0
    boss_pct = (defeated_bosses / total_bosses * 100) if has_bosses else 0

    if has_achievements and has_bosses:
        total_weight = aw + bw
        if total_weight > 0:
            overall_pct = ((achievement_pct * aw) + (boss_pct * bw)) / total_weight
        else:
            overall_pct = 0
    elif has_achievements:
        overall_pct = achievement_pct
    elif has_bosses:
        overall_pct = boss_pct
    else:
        overall_pct = None

    return jsonify({
        "game_id": game_id,
        "overall_percentage": round(overall_pct, 2) if overall_pct is not None else None,
        "overall_percentage_text": str(round(overall_pct, 2)) + "%" if overall_pct is not None else "Sem progresso registrado",
        "achievements": {
            "total": total_achievements,
            "completed": completed_achievements,
            "pending": total_achievements - completed_achievements,
            "percentage": round(achievement_pct, 2) if has_achievements else None,
        },
        "bosses": {
            "total": total_bosses,
            "defeated": defeated_bosses,
            "remaining": total_bosses - defeated_bosses,
            "percentage": round(boss_pct, 2) if has_bosses else None,
        },
        "weights": {
            "achievements": aw,
            "bosses": bw,
        },
        "has_progress": has_achievements or has_bosses,
        "notes": notes["content"] if notes else "",
    })


@progress_bp.route("/games/<int:game_id>/notes", methods=["POST"])
@require_auth
def save_notes(game_id):
    """Salva anotacoes pessoais de um jogo."""
    user_id = get_current_user_id()

    data = request.get_json(silent=True) or {}
    content = data.get("content", "")

    conn = get_connection()
    try:
        conn.execute("""
            INSERT INTO game_notes (game_id, content, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(game_id) DO UPDATE SET
                content = excluded.content,
                updated_at = excluded.updated_at
        """, (game_id, content, datetime.now().isoformat()))
        conn.commit()
        conn.close()
        return jsonify({"message": "Anotacoes salvas"})
    except Exception as e:
        conn.close()
        return jsonify({"error": "Erro ao salvar anotacoes: " + str(e)}), 500


@progress_bp.route("/backup", methods=["POST"])
@require_auth
def create_backup():
    """Cria um backup do banco de dados."""
    try:
        backup_path = backup_db()
        filename = os.path.basename(backup_path)
        return jsonify({
            "message": "Backup criado com sucesso",
            "filename": filename,
            "path": backup_path,
        })
    except Exception as e:
        return jsonify({"error": "Erro ao criar backup: " + str(e)}), 500
