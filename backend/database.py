# -*- coding: utf-8 -*-
"""Gerenciamento do banco de dados SQLite do GamesInfo."""

import sqlite3
import os
import json
from datetime import datetime
from config import Config


def get_connection():
    """Retorna uma conexao com o banco de dados."""
    conn = sqlite3.connect(Config.DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    """Inicializa o banco de dados criando todas as tabelas."""
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL DEFAULT 'usuario',
            settings TEXT DEFAULT '{}',
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS games (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            external_id TEXT,
            slug TEXT NOT NULL,
            name TEXT NOT NULL,
            description TEXT,
            release_date TEXT,
            developer TEXT,
            publisher TEXT,
            genre TEXT,
            platforms TEXT,
            franchise TEXT,
            official_site TEXT,
            trailer_url TEXT,
            cover_url TEXT,
            source_info TEXT DEFAULT '{}',
            last_updated TEXT,
            achievement_weight INTEGER DEFAULT 50,
            boss_weight INTEGER DEFAULT 50,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            UNIQUE(user_id, external_id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS achievements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            game_id INTEGER NOT NULL,
            external_id TEXT,
            name TEXT NOT NULL,
            description TEXT,
            icon_url TEXT,
            is_completed INTEGER NOT NULL DEFAULT 0,
            completed_at TEXT,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS bosses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            game_id INTEGER NOT NULL,
            external_id TEXT,
            name TEXT NOT NULL,
            description TEXT,
            image_url TEXT,
            is_defeated INTEGER NOT NULL DEFAULT 0,
            defeated_at TEXT,
            notes TEXT,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS game_notes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            game_id INTEGER NOT NULL,
            content TEXT DEFAULT '',
            updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
            UNIQUE(game_id)
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS change_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            table_name TEXT NOT NULL,
            record_id INTEGER NOT NULL,
            action TEXT NOT NULL,
            old_values TEXT,
            new_values TEXT,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("CREATE INDEX IF NOT EXISTS idx_games_user_id ON games(user_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_games_slug ON games(slug)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_achievements_game_id ON achievements(game_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_bosses_game_id ON bosses(game_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_achievements_completed ON achievements(is_completed)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_bosses_defeated ON bosses(is_defeated)")

    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] == 0:
        cursor.execute(
            "INSERT INTO users (username, settings) VALUES (?, ?)",
            ("usuario", json.dumps({}))
        )

    conn.commit()
    conn.close()


def backup_db(backup_path=None):
    """Cria um backup do banco de dados."""
    import shutil
    if backup_path is None:
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        backup_path = os.path.join(
            os.path.dirname(Config.DATABASE_PATH),
            "gamesinfo_backup_" + timestamp + ".db"
        )
    try:
        shutil.copy2(Config.DATABASE_PATH, backup_path)
        return backup_path
    except Exception as e:
        raise RuntimeError("Erro ao criar backup: " + str(e))


def migrate_db():
    """Executa migracoes de estrutura se necessario."""
    conn = get_connection()
    cursor = conn.cursor()

    columns = [row[1] for row in cursor.execute("PRAGMA table_info(games)").fetchall()]
    if "achievement_weight" not in columns:
        cursor.execute("ALTER TABLE games ADD COLUMN achievement_weight INTEGER DEFAULT 50")
    if "boss_weight" not in columns:
        cursor.execute("ALTER TABLE games ADD COLUMN boss_weight INTEGER DEFAULT 50")

    columns = [row[1] for row in cursor.execute("PRAGMA table_info(achievements)").fetchall()]
    if "external_id" not in columns:
        cursor.execute("ALTER TABLE achievements ADD COLUMN external_id TEXT")

    columns = [row[1] for row in cursor.execute("PRAGMA table_info(bosses)").fetchall()]
    if "external_id" not in columns:
        cursor.execute("ALTER TABLE bosses ADD COLUMN external_id TEXT")

    conn.commit()
    conn.close()


def auto_backup():
    """Cria backup automatico se o banco ja existe e nao ha backup recente."""
    import glob
    import time
    db_dir = os.path.dirname(Config.DATABASE_PATH)
    backups = glob.glob(os.path.join(db_dir, "gamesinfo_backup_*.db"))

    # Se nao ha backups, cria um inicial
    if not backups:
        try:
            backup_db()
        except Exception:
            pass  # Falha silenciosa - banco pode nao existir ainda
        return

    # Verifica se o backup mais recente tem menos de 24 horas
    try:
        latest_backup = max(backups, key=os.path.getmtime)
        age_hours = (time.time() - os.path.getmtime(latest_backup)) / 3600
        if age_hours > 24:
            backup_db()
    except Exception:
        pass


def migrate_user_settings():
    """Adiciona colunas de configuracao de usuario se necessario."""
    conn = get_connection()
    cursor = conn.cursor()

    # Verifica se a coluna user_name existe na tabela users
    columns = [row[1] for row in cursor.execute("PRAGMA table_info(users)").fetchall()]
    if "user_name" not in columns:
        cursor.execute("ALTER TABLE users ADD COLUMN user_name TEXT")

    if "theme" not in columns:
        cursor.execute("ALTER TABLE users ADD COLUMN theme TEXT DEFAULT 'black'")

    if "password_hash" not in columns:
        cursor.execute("ALTER TABLE users ADD COLUMN password_hash TEXT")

    if "is_registered" not in columns:
        cursor.execute("ALTER TABLE users ADD COLUMN is_registered INTEGER DEFAULT 0")

    conn.commit()
    conn.close()
