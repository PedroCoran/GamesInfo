"""Ponto de entrada WSGI para producao (Gunicorn, uWSGI, etc)."""

import os
from app import create_app

# Configuracao de producao via variavel de ambiente
config_name = os.environ.get("FLASK_ENV", "production")
application = create_app(config_name)

if __name__ == "__main__":
    application.run()