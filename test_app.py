#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Testes automatizados do GamesInfo - Versão 1.4.0 com autenticação."""

import os
import sys
import tempfile
import json
import time

# Adiciona o diretorio raiz ao path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app


def test_app():
    """Executa testes automatizados do GamesInfo com autenticacao."""
    # Cria um banco temporario para testes
    db_fd, db_path = tempfile.mkstemp(suffix='.db')
    os.environ['DATABASE_PATH'] = db_path
    os.environ['FLASK_ENV'] = 'testing'
    os.environ['FLASK_DEBUG'] = '0'

    app = create_app('testing')
    client = app.test_client()

    passed = 0
    failed = 0

    def check(name, condition, detail=""):
        nonlocal passed, failed
        if condition:
            passed += 1
            print("  [PASS] " + name)
        else:
            failed += 1
            print("  [FAIL] " + name + (" - " + detail if detail else ""))

    print("\n=== Testes do GamesInfo v1.4.0 ===\n")

    # ============================================================
    # TESTE 1: Pagina inicial (publica)
    # ============================================================
    print("1. Pagina inicial")
    resp = client.get('/')
    check("Status 200", resp.status_code == 200, str(resp.status_code))
    check("Contem GamesInfo", b'GamesInfo' in resp.data)

    # ============================================================
    # TESTE 2: Pesquisa publica (sem autenticacao)
    # ============================================================
    print("\n2. Pesquisa publica (sem autenticacao)")
    resp = client.get('/api/search?q=zelda')
    data = resp.get_json()
    check("Status 200", resp.status_code == 200)
    check("Retorna resultados", data.get('total', 0) > 0)
    check("Tem resultados", len(data.get('results', [])) > 0)

    # ============================================================
    # TESTE 3: Registro de usuario
    # ============================================================
    print("\n3. Registro de usuario")
    import time
    test_username = f"testuser_{int(time.time())}"
    resp = client.post('/api/auth/register', json={
        'username': test_username,
        'password': 'testpass123'
    })
    data = resp.get_json()
    check("Registro 201", resp.status_code == 201, str(resp.status_code) + " - " + str(data))
    check("Retorna user_id", data.get('user_id') is not None)
    check("Retorna username", data.get('username') == test_username)

    # ============================================================
    # TESTE 4: Login
    # ============================================================
    print("\n4. Login")
    resp = client.post('/api/auth/login', json={
        'username': test_username,
        'password': 'testpass123'
    })
    data = resp.get_json()
    check("Login 200", resp.status_code == 200, str(resp.status_code))
    check("Retorna user_id", data.get('user_id') is not None)
    check("Retorna username", data.get('username') == test_username)

    # ============================================================
    # TESTE 5: Verificar usuario logado
    # ============================================================
    print("\n5. Verificar usuario logado")
    resp = client.get('/api/auth/me')
    data = resp.get_json()
    check("GET /auth/me 200", resp.status_code == 200)
    check("Autenticado", data.get('authenticated') is True)

    # ============================================================
    # TESTE 6: Biblioteca vazia (autenticado)
    # ============================================================
    print("\n6. Biblioteca vazia")
    resp = client.get('/api/library')
    data = resp.get_json()
    check("Status 200", resp.status_code == 200)
    check("Lista vazia", data.get('total') == 0)

    # ============================================================
    # TESTE 7: Adicionar jogo
    # ============================================================
    print("\n7. Adicionar jogo")
    resp = client.post('/api/library', json={
        'external_id': 'local_1',
        'name': 'The Legend of Zelda: Breath of the Wild',
        'slug': 'zelda-botw',
        'source': 'local',
        'cover_url': '/static/images/placeholder.svg',
        'release_date': '2017-03-03',
        'developer': 'Nintendo EPD',
        'publisher': 'Nintendo',
        'genre': 'Action-adventure',
        'platforms': ['Nintendo Switch'],
        'franchise': 'The Legend of Zelda',
    })
    data = resp.get_json()
    check("Status 201", resp.status_code == 201, str(resp.status_code))
    game_id = data.get('game_id')
    check("Retorna game_id", game_id is not None)

    # Teste 8: Duplicata
    print("\n8. Prevencao de duplicata")
    resp = client.post('/api/library', json={
        'external_id': 'local_1',
        'name': 'Duplicate',
        'slug': 'zelda-botw',
        'source': 'local',
    })
    check("Status 409", resp.status_code == 409, str(resp.status_code))

    # Teste 9: Conquistas
    print("\n9. Conquistas")
    resp = client.post('/api/games/' + str(game_id) + '/achievements', json={
        'name': 'Primeira conquista',
        'description': 'Teste',
    })
    check("Adiciona conquista", resp.status_code == 201)

    resp = client.get('/api/games/' + str(game_id) + '/achievements')
    data = resp.get_json()
    check("Lista conquistas", data.get('total') == 1)

    # Marcar como concluida
    ach_id = data['achievements'][0]['id']
    resp = client.put('/api/achievements/' + str(ach_id), json={'is_completed': 1})
    check("Marca como concluída", resp.status_code == 200)

    # Teste 10: Chefes
    print("\n10. Chefes")
    resp = client.post('/api/games/' + str(game_id) + '/bosses', json={
        'name': 'Chefe Teste',
        'description': 'Teste de chefe',
    })
    check("Adiciona chefe", resp.status_code == 201)

    resp = client.get('/api/games/' + str(game_id) + '/bosses')
    data = resp.get_json()
    check("Lista chefes", data.get('total') == 1)

    # Marcar como derrotado
    boss_id = data['bosses'][0]['id']
    resp = client.put('/api/bosses/' + str(boss_id), json={'is_defeated': 1})
    check("Marca como derrotado", resp.status_code == 200)

    # Teste 11: Progresso
    print("\n11. Progresso")
    resp = client.get('/api/games/' + str(game_id) + '/progress')
    data = resp.get_json()
    check("Status 200", resp.status_code == 200)
    check("Tem progresso", data.get('has_progress') is True)
    check("Porcentagem geral", data.get('overall_percentage') is not None)

    # Teste 12: Backup
    print("\n12. Backup")
    resp = client.post('/api/backup')
    check("Status 200", resp.status_code == 200, str(resp.status_code))
    if resp.status_code == 200:
        data = resp.get_json()
        check("Retorna arquivo", data.get('filename') is not None)

    # Teste 13: Remover jogo
    print("\n13. Remover jogo")
    resp = client.delete('/api/library/' + str(game_id))
    check("Status 200", resp.status_code == 200, str(resp.status_code))

    # Teste 14: Configuracoes de usuario (nome e tema)
    print("\n14. Configuracoes de Usuario")

    resp = client.get('/api/user/settings')
    data = resp.get_json()
    check("GET settings inicial 200", resp.status_code == 200)

    resp = client.post('/api/user/settings', json={'userName': 'Pedro'})
    check("POST nome simples 200", resp.status_code == 200)

    resp = client.post('/api/user/settings', json={'userName': 'João Silva'})
    check("POST nome maiusculas/minusculas 200", resp.status_code == 200)

    resp = client.post('/api/user/settings', json={'userName': 'User123'})
    check("POST nome com numeros 200", resp.status_code == 200)

    resp = client.post('/api/user/settings', json={'userName': 'Maria @ Costa!'})
    check("POST nome com especiais e espacos 200", resp.status_code == 200)

    resp = client.post('/api/user/settings', json={'theme': 'white'})
    check("POST tema branco 200", resp.status_code == 200)

    resp = client.post('/api/user/settings', json={'theme': 'brown'})
    check("POST tema marrom 200", resp.status_code == 200)

    resp = client.get('/api/user/settings')
    data = resp.get_json()
    check("GET settings apos salvar 200", resp.status_code == 200)
    check("userName persistido", data.get('userName') == 'Maria @ Costa!')
    check("tema persistido", data.get('theme') == 'brown')

    # Teste 15: Logout
    print("\n15. Logout")
    resp = client.post('/api/auth/logout')
    check("Logout 200", resp.status_code == 200)

    # Teste 16: Acesso negado apos logout
    print("\n16. Acesso negado apos logout")
    resp = client.get('/api/library')
    check("Biblioteca negada 401", resp.status_code == 401)

    # Limpeza
    os.close(db_fd)
    os.unlink(db_path)

    print("\n=== Resultado: %d passou, %d falhou ===" % (passed, failed))
    return failed == 0


if __name__ == '__main__':
    success = test_app()
    sys.exit(0 if success else 1)
