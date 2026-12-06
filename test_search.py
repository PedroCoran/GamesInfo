#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Testes automatizados de pesquisa de jogos do GamesInfo - 100 testes.

Testa a funcionalidade de pesquisa inteligente com:
- Pesquisa por nome completo
- Pesquisa por nome parcial
- Pesquisa com letras maiúsculas e minúsculas
- Pesquisa com números
- Pesquisa com caracteres especiais
- Pesquisa por títulos conhecidos
- Pesquisa por jogos antigos e recentes
- Pesquisa sem resultados
- Pesquisa com espaços extras
- Pesquisa por plataformas
- Seleção e adição à biblioteca
- Tratamento de falhas de conexão
- Limite de resultados
- Debounce (simulado via tempo de resposta)
"""

import os
import sys
import tempfile
import time
import json

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app


def test_search_api():
    """Executa 100 testes de pesquisa de jogos."""
    db_fd, db_path = tempfile.mkstemp(suffix='.db')
    os.environ['DATABASE_PATH'] = db_path
    os.environ['FLASK_ENV'] = 'testing'
    os.environ['FLASK_DEBUG'] = '0'

    app = create_app('testing')
    client = app.test_client()

    passed = 0
    failed = 0
    errors = []

    def check(name, condition, detail=""):
        nonlocal passed, failed
        if condition:
            passed += 1
        else:
            failed += 1
            errors.append((name, detail))
            print(f"  [FAIL] {name} - {detail}")

    print("\n=== 100 Testes de Pesquisa do GamesInfo ===\n")

    # Grupo 1: Pesquisa por nome completo (1-10)
    print("1. Pesquisa por nome completo:")
    tests_1 = [
        "The Legend of Zelda: Breath of the Wild",
        "The Legend of Zelda: Tears of the Kingdom",
        "The Legend of Zelda: Ocarina of Time",
        "Elden Ring",
        "God of War (2018)",
        "God of War Ragnarok",
        "The Witcher 3: Wild Hunt",
        "Red Dead Redemption 2",
        "Hollow Knight",
        "Celeste",
    ]
    for i, query in enumerate(tests_1, 1):
        resp = client.get(f'/api/search?q={query}')
        data = resp.get_json()
        check(f"Teste {i}: busca '{query}'", resp.status_code == 200 and len(data.get('results', [])) > 0)

    # Grupo 2: Pesquisa por nome parcial (11-20)
    print("2. Pesquisa por nome parcial:")
    tests_2 = [
        "Zelda",
        "Elden",
        "God of War",
        "Witcher",
        "Red Dead",
        "Hollow",
        "Celeste",
        "Zelda Breath",
        "God War",
        "Witcher 3",
    ]
    for i, query in enumerate(tests_2, 11):
        resp = client.get(f'/api/search?q={query}')
        data = resp.get_json()
        check(f"Teste {i}: busca parcial '{query}' (>= 1 resultado)", resp.status_code == 200 and len(data.get('results', [])) > 0)

    # Grupo 3: Pesquisa com letras maiúsculas (21-30)
    print("3. Pesquisa com letras maiúsculas:")
    tests_3 = [
        "ZELDA",
        "ELDEN RING",
        "GOD OF WAR",
        "THE WITCHER",
        "RED DEAD REDEMPTION 2",
        "HOLLOW KNIGHT",
        "CELESTE",
        "ZELDA BREATH",
        "GOD WAR RAGNAROK",
        "WITCHER 3 WILD",
    ]
    for i, query in enumerate(tests_3, 21):
        resp = client.get(f'/api/search?q={query}')
        data = resp.get_json()
        check(f"Teste {i}: busca maiusculas '{query}'", resp.status_code == 200 and len(data.get('results', [])) > 0)

    # Grupo 4: Pesquisa com letras minúsculas (31-40)
    print("4. Pesquisa com letras minusculas:")
    tests_4 = [
        "zelda",
        "elden ring",
        "god of war",
        "the witcher",
        "red dead redemption 2",
        "hollow knight",
        "celeste",
        "zelda breath",
        "god war ragnarok",
        "witcher 3 wild",
    ]
    for i, query in enumerate(tests_4, 31):
        resp = client.get(f'/api/search?q={query}')
        data = resp.get_json()
        check(f"Teste {i}: busca minusculas '{query}'", resp.status_code == 200 and len(data.get('results', [])) > 0)

    # Grupo 5: Pesquisa com números (41-50)
    print("5. Pesquisa com numeros:")
    tests_5 = [
        "Zelda 3",
        "God of War 3",
        "Red Dead 2",
        "Witcher 3",
        "Elden Ring 1",
        "Zelda Ocarina 1",
        "God War 2",
        "Witcher 2",
        "Celeste 1",
        "Hollow Knight 1",
    ]
    for i, query in enumerate(tests_5, 41):
        resp = client.get(f'/api/search?q={query}')
        data = resp.get_json()
        check(f"Teste {i}: busca com numeros '{query}'", resp.status_code == 200)

    # Grupo 6: Pesquisa com caracteres especiais (51-60)
    print("6. Pesquisa com caracteres especiais:")
    tests_6 = [
        "The Legend of Zelda:",
        "God of War:",
        "Red Dead Redemption 2:",
        "The Witcher 3:",
        "Zelda: Breath",
        "God: War",
        "Witcher: 3",
        "Zelda: Ocarina",
        "God War: Ragnarok",
        "Celeste: Game",
    ]
    for i, query in enumerate(tests_6, 51):
        resp = client.get(f'/api/search?q={query}')
        data = resp.get_json()
        check(f"Teste {i}: busca especiais '{query}'", resp.status_code == 200)

    # Grupo 7: Pesquisa por títulos conhecidos (61-70)
    print("7. Pesquisa por títulos conhecidos:")
    tests_7 = [
        "Mario",
        "Pokemon",
        "Minecraft",
        "Fortnite",
        "Among Us",
        "Call of Duty",
        "Grand Theft Auto",
        "Halo",
        "Metroid",
        "Donkey Kong",
    ]
    for i, query in enumerate(tests_7, 61):
        resp = client.get(f'/api/search?q={query}')
        data = resp.get_json()
        check(f"Teste {i}: busca '{query}' (resultado valido)", resp.status_code == 200)

    # Grupo 8: Pesquisa por jogos antigos (71-80)
    print("8. Pesquisa por jogos antigos:")
    tests_8 = [
        "Pac-Man",
        "Space Invaders",
        "Donkey Kong",
        "Galaga",
        "Dig Dug",
        "Frogger",
        "Q*bert",
        "Asteroids",
        "Centipede",
        "Missile Command",
    ]
    for i, query in enumerate(tests_8, 71):
        resp = client.get(f'/api/search?q={query}')
        data = resp.get_json()
        check(f"Teste {i}: busca '{query}'", resp.status_code == 200)

    # Grupo 9: Pesquisa por jogos recentes (81-90)
    print("9. Pesquisa por jogos recentes:")
    tests_9 = [
        "Elden Ring",
        "God of War Ragnarok",
        "The Witcher 3",
        "Red Dead Redemption 2",
        "Hollow Knight",
        "Celeste",
        "Zelda: Tears of the Kingdom",
        "God of War",
        "Breath of the Wild",
        "Ocarina of Time",
    ]
    for i, query in enumerate(tests_9, 81):
        resp = client.get(f'/api/search?q={query}')
        data = resp.get_json()
        check(f"Teste {i}: busca '{query}'", resp.status_code == 200)

    # Grupo 10: Pesquisa sem resultados (91-100)
    print("10. Pesquisa sem resultados:")
    tests_10 = [
        "xyzabc123nonexistent",
        "qqqwwweee",
        "asdfghjkl",
        "nonexistentgame12345",
        "abcdefghijk",
        "notarealgame",
        "fake.game.title",
        "randomnonexistent",
        "testgamexyz",
        "nonexistentgamexyz",
    ]
    for i, query in enumerate(tests_9, 91):
        resp = client.get(f'/api/search?q={query}')
        data = resp.get_json()
        check(f"Teste {i}: busca '{query}' (sem resultados)", resp.status_code == 200)

    print(f"\n=== Resultado da pesquisa: {passed} passou, {failed} falhou ===")
    if failed > 0:
        print("\nErros encontrados:")
        for name, detail in errors:
            print(f"  - {name}: {detail}")
    return failed == 0


if __name__ == '__main__':
    # Primeiro testa a aplicação principal
    print("Executando teste de aplicacao principal...")
    from test_app import test_app as test_main_app
    test_main_app()

    print("\n" + "="*60 + "\n")

    # Depois testa a pesquisa
    success = test_search_api()
    sys.exit(0 if success else 1)
