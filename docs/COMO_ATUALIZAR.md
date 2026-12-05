# GamesInfo - Como Atualizar o Site Futuramente

## Resumo

Este documento explica como atualizar o GamesInfo ja publicado na internet sem precisar executar o servidor manualmente pelo terminal local.

---

## 1. Fluxo de Atualizacao

O projeto esta hospedado no GitHub e vinculado ao PythonAnywhere. Para atualizar:

1. Faça as alteracoes no codigo localmente
2. Teste as alteracoes com `python test_app.py`
3. Faça commit e push para o GitHub
4. No painel do PythonAnywhere, faça o pull das alteracoes e recarregue o web app

---

## 2. Passo a Passo para Atualizacao

### Passo 1: Alterar o codigo localmente
```bash
cd "C:\Users\Pedro\Documents\GamesInfo"
# Faça suas alteracoes nos arquivos
```

### Passo 2: Testar localmente
```bash
pip install -r requirements.txt
python test_app.py
python run.py
# Acesse http://127.0.0.1:5000 para verificar manualmente
```

### Passo 3: Fazer commit e push para o GitHub
```bash
git add .
git commit -m "descricao das alteracoes"
git push origin main
```

### Passo 4: Atualizar no PythonAnywhere
1. Acesse https://www.pythonanywhere.com/ e faca login
2. Vá em **Consoles** → **Bash console** (ou abra um console existente)
3. Execute os comandos:

```bash
cd ~/GamesInfo
source venv/bin/activate
git pull origin main
pip install -r requirements.txt  # so se houver novas dependencias
```

4. Vá em **Web** no painel do PythonAnywhere
5. Clique em **Reload** no seu web app

### Passo 5: Verificar a atualizacao
Acesse sua URL publica (ex: `https://seuusuario.pythonanywhere.com`) e verifique se as alteracoes estao funcionando.

---

## 3. Atualizacao de Variaveis de Ambiente

Se precisar alterar o `.env` (ex: nova `SECRET_KEY` ou `RAWG_API_KEY`):

1. No painel do PythonAnywhere, vá em **Consoles** → **Bash console**
2. Execute:
```bash
cd ~/GamesInfo
nano .env
```
3. Faça as alteracoes necessarias
4. Salve (`Ctrl+O`, `Enter`) e saia (`Ctrl+X`)
5. No painel **Web**, clique em **Reload**

---

## 4. Atualizacao de Dependencias

Se adicionou novas bibliotecas Python:

1. Adicione ao `requirements.txt`:
```
nova-biblioteca==versao
```

2. Faça commit e push:
```bash
git add requirements.txt
git commit -m "adiciona nova dependencia"
git push origin main
```

3. No PythonAnywhere:
```bash
cd ~/GamesInfo
source venv/bin/activate
git pull origin main
pip install -r requirements.txt
```

4. No painel **Web**, clique em **Reload**

---

## 5. Backup e Restauracao

### Criar backup manual
No console do PythonAnywhere:
```bash
cd ~/GamesInfo
source venv/bin/activate
python -c "from backend.database import backup_db; print(backup_db())"
```

Ou via API (quando o site estiver online):
```bash
curl -X POST https://seuusuario.pythonanywhere.com/api/backup
```

### Restaurar backup
Copie o arquivo de backup sobre o `database/gamesinfo.db`:
```bash
cp database/gamesinfo_backup_YYYYMMDD_HHMMSS.db database/gamesinfo.db
```

---

## 6. Solucao de Problemas Comuns

| Problema | Solucao |
|----------|---------|
| Site nao carrega apos atualizacao | Clique em **Reload** no painel Web do PythonAnywhere |
| Erro 500 | Verifique os **Log files** no painel Web |
| Mudancas nao aparecem | Verifique se fez `git pull` e `git push` corretamente |
| Erro de dependencia | Execute `pip install -r requirements.txt` no console |
| Banco de dados nao persiste | Verifique se `DATABASE_PATH` esta correto no `.env` |

---

## 7. Comandos Uteis (PythonAnywhere Bash)

```bash
# Verificar se o app esta rodando
ps aux | grep gunicorn

# Ver logs de erro
cat /var/www/seuusuario_pythonanywhere_com_error.log

# Ver logs do servidor
cat /var/www/seuusuario_pythonanywhere_com_server.log

# Reiniciar o web app (via touch no WSGI)
touch /var/www/seuusuario_pythonanywhere_com_wsgi.py
```
