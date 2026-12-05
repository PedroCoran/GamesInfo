#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Testes automatizados do GamesInfo."""

import os
import sys
import tempfile
import json

# Adiciona o diretorio raiz ao path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app


def test_app():
    """Executa testes basicos da aplicacao."""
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

    print("\n=== Testes do GamesInfo ===\n")

    # Teste 1: Página inicial
    print("1. Pagina inicial")
    resp = client.get('/')
    check("Status 200", resp.status_code == 200, str(resp.status_code))
    check("Contem GamesInfo", b'GamesInfo' in resp.data)

    # Teste 2: Biblioteca vazia
    print("\n2. Biblioteca")
    resp = client.get('/api/library')
    data = resp.get_json()
    check("Status 200", resp.status_code == 200)
    check("Lista vazia", data.get('total') == 0)

    # Teste 3: Adicionar jogo
    print("\n3. Adicionar jogo")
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

    # Teste 4: Duplicata
    print("\n4. Prevencao de duplicata")
    resp = client.post('/api/library', json={
        'external_id': 'local_1',
        'name': 'Duplicate',
        'slug': 'zelda-botw',
        'source': 'local',
    })
    check("Status 409", resp.status_code == 409, str(resp.status_code))

    # Teste 5: Busca
    print("\n5. Pesquisa")
    resp = client.get('/api/search?q=zelda')
    data = resp.get_json()
    check("Status 200", resp.status_code == 200)
    check("Retorna resultados", data.get('total', 0) > 0)

    # Teste 6: Conquistas
    print("\n6. Conquistas")
    resp = client.post('/api/games/' + str(game_id) + '/achievements', json={
        'name': 'Primeira conquista',
        'description': 'Teste',
    })
    check("Adiciona conquista", resp.status_code == 201)

    resp = client.get('/api/games/' + str(game_id) + '/achievements')
    data = resp.get_json()
    check("Lista conquistas", data.get('total') == 1)

    # Marcar como concluída
    ach_id = data['achievements'][0]['id']
    resp = client.put('/api/achievements/' + str(ach_id), json={'is_completed': 1})
    check("Marca como concluída", resp.status_code == 200)

    # Teste 7: Chefes
    print("\n7. Chefes")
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

    # Teste 8: Progresso
    print("\n8. Progresso")
    resp = client.get('/api/games/' + str(game_id) + '/progress')
    data = resp.get_json()
    check("Status 200", resp.status_code == 200)
    check("Tem progresso", data.get('has_progress') is True)
    check("Porcentagem geral", data.get('overall_percentage') is not None)

    # Teste 9: Backup
    print("\n9. Backup")
    resp = client.post('/api/backup')
    check("Status 200", resp.status_code == 200, str(resp.status_code))
    if resp.status_code == 200:
        data = resp.get_json()
        check("Retorna arquivo", data.get('filename') is not None)

    # Teste 10: Remover jogo
    print("\n10. Remover jogo")
    resp = client.delete('/api/library/' + str(game_id))
    check("Status 200", resp.status_code == 200, str(resp.status_code))

    # Teste 11: Configuracoes de usuario (nome e tema)
    print("\n11. Configuracoes de Usuario")
    
    # 11a: Obter configuracoes iniciais
    resp = client.get('/api/user/settings')
    data = resp.get_json()
    check("GET settings inicial 200", resp.status_code == 200)
    print("      (userName inicial: '" + str(data.get('userName')) + "', tema inicial: '" + str(data.get('theme')) + "')")

    # 11b: Salvar nome simples
    resp = client.post('/api/user/settings', json={'userName': 'Pedro'})
    check("POST nome simples 200", resp.status_code == 200)

    # 11c: Salvar nome com maiusculas e minusculas
    resp = client.post('/api/user/settings', json={'userName': 'João Silva'})
    check("POST nome maiusculas/minusculas 200", resp.status_code == 200)

    # 11d: Salvar nome com numeros
    resp = client.post('/api/user/settings', json={'userName': 'User123'})
    check("POST nome com numeros 200", resp.status_code == 200)

    # 11e: Salvar nome com caracteres especiais e espacos
    resp = client.post('/api/user/settings', json={'userName': 'Maria @ Costa!'})
    check("POST nome com especiais e espacos 200", resp.status_code == 200)

    # 11f: Salvar tema branco
    resp = client.post('/api/user/settings', json={'theme': 'white'})
    check("POST tema branco 200", resp.status_code == 200)

    # 11g: Salvar tema cinza
    resp = client.post('/api/user/settings', json={'theme': 'gray'})
    check("POST tema cinza 200", resp.status_code == 200)

    # 11h: Obter configuracoes apos salvar
    resp = client.get('/api/user/settings')
    data = resp.get_json()
    check("GET settings apos salvar 200", resp.status_code == 200)
    check("userName persistido", data.get('userName') == 'Maria @ Costa!')
    check("tema persistido", data.get('theme') == 'gray')

    # Teste 12: Remover jogo (já testado acima, mas verificar consistência)
    print("\n12. Consistência de dados após operações de usuário")
    resp = client.get('/api/library')
    data = resp.get_json()
    check("Biblioteca ainda acessível", resp.status_code == 200)

    # Limpeza
    os.close(db_fd)
    os.unlink(db_path)

    print("\n=== Resultado: %d passou, %d falhou ===" % (passed, failed))
    return failed == 0


if __name__ == '__main__':
    success = test_app()
    sys.exit(0 if success else 1)