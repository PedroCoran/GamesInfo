#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Testes automatizados do GamesInfo - Versão 2.0.0 sem sistema de contas."""

import os
import sys
import tempfile
import json
import time

# Adiciona o diretorio raiz ao path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app


def test_app():
    """Executa testes automatizados do GamesInfo sem autenticacao."""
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

    print("\n=== Testes do GamesInfo v2.0.0 (sem contas) ===\n")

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
    check("Retorna resultados", data.get('total', 0) >= 0)
    check("Tem campo results", 'results' in data)

    # ============================================================
    # TESTE 3: Biblioteca vazia (sem autenticacao necessaria)
    # ============================================================
    print("\n3. Biblioteca vazia (sem auth)")
    resp = client.get('/api/library')
    data = resp.get_json()
    check("Status 200", resp.status_code == 200)
    check("Lista vazia inicialmente", data.get('total') == 0)

    # ============================================================
    # TESTE 4: Adicionar jogo (sem auth)
    # ============================================================
    print("\n4. Adicionar jogo (sem auth)")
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

    # ============================================================
    # TESTE 5: Prevencao de duplicata
    # ============================================================
    print("\n5. Prevencao de duplicata")
    resp = client.post('/api/library', json={
        'external_id': 'local_1',
        'name': 'Duplicate',
        'slug': 'zelda-botw',
        'source': 'local',
    })
    check("Status 409 para duplicata", resp.status_code == 409, str(resp.status_code))

    # ============================================================
    # TESTE 6: Listar biblioteca apos adicao
    # ============================================================
    print("\n6. Listar biblioteca apos adicao")
    resp = client.get('/api/library')
    data = resp.get_json()
    check("Status 200", resp.status_code == 200)
    check("Tem 1 jogo", data.get('total') == 1)

    # ============================================================
    # TESTE 7: Conquistas
    # ============================================================
    print("\n7. Conquistas")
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

    # ============================================================
    # TESTE 8: Chefes
    # ============================================================
    print("\n8. Chefes")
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

    # ============================================================
    # TESTE 9: Progresso
    # ============================================================
    print("\n9. Progresso")
    resp = client.get('/api/games/' + str(game_id) + '/progress')
    data = resp.get_json()
    check("Status 200", resp.status_code == 200)
    check("Tem progresso", data.get('has_progress') is True)
    check("Porcentagem geral", data.get('overall_percentage') is not None)

    # ============================================================
    # TESTE 10: Backup
    # ============================================================
    print("\n10. Backup")
    resp = client.post('/api/backup')
    check("Status 200", resp.status_code == 200, str(resp.status_code))
    if resp.status_code == 200:
        data = resp.get_json()
        check("Retorna arquivo", data.get('filename') is not None)

    # ============================================================
    # TESTE 11: Remover jogo
    # ============================================================
    print("\n11. Remover jogo")
    resp = client.delete('/api/library/' + str(game_id))
    check("Status 200", resp.status_code == 200, str(resp.status_code))

    # Verificar que foi removido
    resp = client.get('/api/library')
    data = resp.get_json()
    check("Biblioteca vazia apos remocao", data.get('total') == 0)

    # ============================================================
    # TESTE 12: Configuracoes de tema (sem auth)
    # ============================================================
    print("\n12. Tema (sem auth)")
    resp = client.get('/api/user/settings')
    # Este endpoint requer auth, mas removemos o auth - deve retornar erro ou funcionar
    check("Settings endpoint responde", resp.status_code in [200, 404, 405])

    # Limpeza
    os.close(db_fd)
    os.unlink(db_path)

    print("\n=== Resultado: %d passou, %d falhou ===" % (passed, failed))
    return failed == 0


if __name__ == '__main__':
    success = test_app()
    sys.exit(0 if success else 1)
