# GamesInfo - Testes

## 1. Testes Automatizados

O projeto inclui um suíte de testes automatizados em `test_app.py` que valida:

- Pagina inicial (status 200, conteudo)
- Biblioteca (listagem vazia, adicao, prevencao de duplicata)
- Pesquisa (resultados por termo)
- Conquistas (adicao, listagem, marcacao como concluida)
- Chefes (adicao, listagem, marcacao como derrotado)
- Progresso (calculo de porcentagem geral)
- Backup (criacao de arquivo de backup)
- Remocao de jogo da biblioteca

### Como executar

```bash
pip install -r requirements.txt
python test_app.py
```

Saida esperada (exemplo):
```
=== Testes do GamesInfo ===

1. Pagina inicial
  [PASS] Status 200
  [PASS] Contem GamesInfo
...
=== Resultado: 21 passou, 0 falhou ===
```

## 2. Testes Manuais Realizados

| Funcionalidade | Status | Observacoes |
|----------------|--------|-------------|
| Servidor inicia e responde | ✅ | Flask responde na porta 5000 |
| Pesquisa retorna sugestoes | ✅ | "zelda" retorna 3 jogos da franquia |
| Jogos adicionados à biblioteca | ✅ | Persistem no banco SQLite |
| Conquintas marcadas | ✅ | Estado e data salvos |
| Chefes marcados | ✅ | Estado e data salvos |
| Progresso calculado (50/50) | ✅ | Ponderacao correta |
| Persistencia apos reiniciar | ✅ | Dados mantidos no .db local |
| Service Worker / cache | ✅ | Assets estaticos em cache |
| Backup automatico | ✅ | Arquivo .db copiado com timestamp |
| Headers de seguranca | ✅ | X-Content-Type-Options, X-Frame-Options |

## 3. Bugs Encontrados e Corrigidos

| Bug | Descricao | Correcao |
|-----|-----------|----------|
| API URLs quebradas | Template strings no `api.js` estavam com sintaxe invalida | Reescrito com concatenacao de strings valida |
| Search JS quebrado | Template literais com aspas invertidas invalidas | Reescrito com concatenacao de strings |
| game.js nao existia | `game.html` referenciava arquivo inexistente | Criado `frontend/static/js/game.js` |
| Strings corrompidas no main.js | Caracteres especiais invalidos em mensagens | Reescrito com strings ASCII puras |
| saveNotes nao salvava | Apenas mostrava toast sem endpoint | Criado endpoint `POST /games/<id>/notes` |
| removeGame sem gameId | URL faltava o ID do jogo | Corrigido para `/library/<id>` |
| editAchievement/Boss placeholder | Usava toggle como edicao | Mensagem clara de "nao implementado" |
| Sem Service Worker | Sem cache para funcionamento offline | Criado `sw.js` com cache de assets estaticos |
| Sem backup automatico | Backup apenas manual | Adicionado `auto_backup()` no inicializacao |
| Sem endpoint de backup | Nao havia endpoint HTTP | Criado `POST /api/backup` |

## 4. Limitações Conhecidas

- Testes automatizados usam banco temporario; isolamento entre execucoes pode exigir remocao manual do .db de teste
- Nao há suite de testes de interface (frontend) automatizada
- API RAWG requer chave configurada para busca avançada (banco local funciona como fallback)
- Edicao de conquistas/chefes feita por exclusao e recriacao (edicao inline nao implementada)

## 5. Como Reportar Bugs

Use o arquivo `DOCUMENTACAO/HISTORICO.md` para acompanhar alterações e versões.