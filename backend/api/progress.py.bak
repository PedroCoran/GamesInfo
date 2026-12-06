# -*- coding: utf-8 -*-
"""API de calculo de progresso de conclusao e autenticacao de usuarios."""

from flask import Blueprint, request, jsonify, session
from backend.database import get_connection, backup_db
from datetime import datetime
import os
import json
from werkzeug.security import generate_password_hash, check_password_hash

progress_bp = Blueprint("progress", __name__)


def get_current_user_id():
    """Retorna o ID do usuario logado na sessao."""
    return session.get("user_id")


def require_auth(f):
    """Decorator para rotas que requerem autenticacao."""
    from functools import wraps

    @wraps(f)
    def decorated(*args, **kwargs):
        user_id = get_current_user_id()
        if not user_id:
            return jsonify({"error": "Autenticacao requerida"}), 401
        return f(*args, **kwargs)

    return decorated


@progress_bp.route("/auth/register", methods=["POST"])
def register():
    """Registra um novo usuario."""
    data = request.get_json(silent=True) or {}
    username = data.get("username", "").strip()
    password = data.get("password", "")

    if not username or len(username) < 3:
        return jsonify({"error": "Nome de usuario deve ter pelo menos 3 caracteres"}), 400

    if not password or len(password) < 6:
        return jsonify({"error": "Senha deve ter pelo menos 6 caracteres"}), 400

    conn = get_connection()
    try:
        # Verifica se usuario ja existe
        existing = conn.execute(
            "SELECT id FROM users WHERE username = ?", (username,)
        ).fetchone()
        if existing:
            conn.close()
            return jsonify({"error": "Nome de usuario ja existe"}), 409

        # Cria o usuario com senha hash
        password_hash = generate_password_hash(password)
        cursor = conn.execute(
            "INSERT INTO users (username, password_hash, settings, is_registered, created_at) VALUES (?, ?, ?, 1, ?)",
            (username, password_hash, json.dumps({}), datetime.now().isoformat()),
        )
        user_id = cursor.lastrowid
        conn.commit()
        conn.close()

        # Faz login automatico
        session["user_id"] = user_id
        session["username"] = username

        return jsonify({
            "message": "Usuario registrado com sucesso",
            "user_id": user_id,
            "username": username,
        }), 201
    except Exception as e:
        conn.close()
        return jsonify({"error": "Erro ao registrar usuario: " + str(e)}), 500


@progress_bp.route("/auth/login", methods=["POST"])
def login():
    """Faz login do usuario."""
    data = request.get_json(silent=True) or {}
    username = data.get("username", "").strip()
    password = data.get("password", "")

    if not username or not password:
        return jsonify({"error": "Nome de usuario e senha sao obrigatorios"}), 400

    conn = get_connection()
    try:
        user = conn.execute(
            "SELECT id, username, password_hash FROM users WHERE username = ?",
            (username,),
        ).fetchone()
        conn.close()

        if not user or not check_password_hash(user["password_hash"], password):
            return jsonify({"error": "Nome de usuario ou senha invalidos"}), 401

        session["user_id"] = user["id"]
        session["username"] = user["username"]

        return jsonify({
            "message": "Login realizado com sucesso",
            "user_id": user["id"],
            "username": user["username"],
        })
    except Exception as e:
        conn.close()
        return jsonify({"error": "Erro ao fazer login: " + str(e)}), 500


@progress_bp.route("/auth/logout", methods=["POST"])
def logout():
    """Faz logout do usuario."""
    session.clear()
    return jsonify({"message": "Logout realizado com sucesso"})


@progress_bp.route("/auth/me", methods=["GET"])
def me():
    """Retorna informacoes do usuario logado."""
    user_id = get_current_user_id()
    if not user_id:
        return jsonify({"authenticated": False}), 200

    conn = get_connection()
    try:
        user = conn.execute(
            "SELECT id, username, user_name, theme FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()
        conn.close()

        if not user:
            session.clear()
            return jsonify({"authenticated": False}), 200

        return jsonify({
            "authenticated": True,
            "user_id": user["id"],
            "username": user["username"],
            "user_name": user["user_name"],
            "theme": user["theme"] or "black",
        })
    except Exception as e:
        conn.close()
        return jsonify({"error": "Erro ao obter usuario: " + str(e)}), 500


@progress_bp.route("/games/<int:game_id>/progress", methods=["GET"])
@require_auth
def get_progress(game_id):
    """Calcula e retorna o progresso de conclusao de um jogo.

    Formula:
        - 50% peso para conquistas
        - 50% peso para chefes
        - Considera apenas categorias com itens cadastrados
    """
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


@progress_bp.route("/user/settings", methods=["GET"])
@require_auth
def get_user_settings():
    """Retorna as configuracoes do usuario (nome e tema)."""
    user_id = get_current_user_id()

    conn = get_connection()
    try:
        user = conn.execute(
            "SELECT user_name, theme FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()
        conn.close()

        if not user:
            return jsonify({"error": "Usuario nao encontrado"}), 404

        return jsonify({
            "userName": user["user_name"],
            "theme": user["theme"] or "black",
        })
    except Exception as e:
        conn.close()
        return jsonify({"error": "Erro ao obter configuracoes: " + str(e)}), 500


@progress_bp.route("/user/settings", methods=["POST"])
@require_auth
def save_user_settings():
    """Salva as configuracoes do usuario (nome e tema)."""
    user_id = get_current_user_id()

    data = request.get_json(silent=True) or {}
    user_name = data.get("userName")
    theme = data.get("theme")

    conn = get_connection()
    try:
        updates = []
        params = []

        if user_name is not None:
            updates.append("user_name = ?")
            params.append(user_name.strip())

        if theme is not None:
            updates.append("theme = ?")
            params.append(theme)

        if not updates:
            return jsonify({"error": "Nenhum campo para atualizar"}), 400

        params.append(user_id)

        conn.execute(
            "UPDATE users SET " + ", ".join(updates) + " WHERE id = ?",
            params
        )
        conn.commit()
        conn.close()

        return jsonify({"message": "Configuracoes salvas"})
    except Exception as e:
        conn.close()
        return jsonify({"error": "Erro ao salvar configuracoes: " + str(e)}), 500
