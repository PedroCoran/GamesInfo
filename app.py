# -*- coding: utf-8 -*-
"""Aplicacao principal do GamesInfo - Flask."""

import os
from flask import Flask, jsonify, send_from_directory, session, request
from flask_cors import CORS
from config import config_by_name
from datetime import timedelta


def create_app(config_name=None):
    """Factory para criar a aplicacao Flask."""
    if config_name is None:
        config_name = os.environ.get("FLASK_ENV", "default")

    app = Flask(__name__, static_folder="frontend/static", template_folder="frontend/templates")
    app.config.from_object(config_by_name.get(config_name, config_by_name["default"]))

    # Configuracao de sessao para autenticacao
    app.secret_key = app.config.get("SECRET_KEY", "dev-secret-key-change-in-production")
    app.config["SESSION_TYPE"] = "filesystem"
    app.config["PERMANENT_SESSION_LIFETIME"] = timedelta(days=7)
    app.config["SESSION_COOKIE_HTTPONLY"] = True
    app.config["SESSION_COOKIE_SAMESITE"] = "Lax"

    CORS(app, supports_credentials=True)

    # Garante que o diretorio do banco exista
    db_path = app.config["DATABASE_PATH"]
    db_dir = os.path.dirname(db_path)
    if db_dir and not os.path.exists(db_dir):
        os.makedirs(db_dir)

    # Registra blueprints das APIs
    from backend.api.games import games_bp
    from backend.api.library import library_bp
    from backend.api.achievements import achievements_bp
    from backend.api.bosses import bosses_bp
    from backend.api.progress import progress_bp

    app.register_blueprint(games_bp, url_prefix="/api")
    app.register_blueprint(library_bp, url_prefix="/api")
    app.register_blueprint(achievements_bp, url_prefix="/api")
    app.register_blueprint(bosses_bp, url_prefix="/api")
    app.register_blueprint(progress_bp, url_prefix="/api")

    # Inicializa o banco de dados
    with app.app_context():
        from backend.database import init_db, auto_backup, migrate_user_settings
        init_db()
        migrate_user_settings()
        auto_backup()

    # Middleware: exige autenticacao para rotas da API (exceto auth, search e jogos publicos)
    @app.before_request
    def require_auth_middleware():
        if request.path.startswith("/api/"):
            # Rotas que nao requerem autenticacao
            public_routes = [
                "/api/auth/register",
                "/api/auth/login",
                "/api/auth/me",
                "/api/search",
            ]
            if request.path in public_routes or request.path.startswith("/api/search"):
                return None

            user_id = session.get("user_id")
            if not user_id:
                return jsonify({"error": "Autenticacao requerida"}), 401

    # Rotas de paginas (front-end)
    @app.route("/")
    def index():
        return send_from_directory("frontend/templates", "index.html")

    @app.route("/game/<int:game_id>")
    def game_detail(game_id):
        return send_from_directory("frontend/templates", "game.html")

    @app.route("/<path:filename>")
    def static_files(filename):
        return send_from_directory("frontend/static", filename)

    # Headers de seguranca para producao
    @app.after_request
    def add_security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "no-referrer"
        return response

    # Tratamento de erros global
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({"error": "Recurso nao encontrado"}), 404

    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({"error": "Erro interno do servidor"}), 500

    return app
