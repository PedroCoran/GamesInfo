# GamesInfo - Guia de Publicacao e Deploy

## Resumo

Este documento descreve o processo de preparacao e publicacao do GamesInfo na internet, permitindo acesso via URL permanente sem depender de executar o servidor localmente.

---

## 1. Plataforma de Hospedagem Escolhida

### PythonAnywhere (Plano Gratuito - Recomendado)

**Por que escolher:**
- Suporte nativo a Python e Flask
- Banco de dados SQLite persistente no plano gratuito
- URL gratuita: `seudominio.pythonanywhere.com`
- Interface web para gerenciamento
- Não requer cartão de crédito para o plano gratuito

**Limitações do plano gratuito:**
- 1 web app ativo
- 100 MB de armazenamento
- Banco de dados local (arquivo SQLite)
- Agendamento de tarefas limitado (2 vezes por dia)

### Alternativa: Render (Plano Gratuito)

- URL gratuita: `seuapp.onrender.com`
- Suporta Python/Flask
- **Limitação:** O banco de dados SQLite não persiste no plano gratuito (sistema de arquivos efêmero). Para persistência, seria necessário um banco externo PostgreSQL (pago).

---

## 2. Estrutura de Producao

### Arquivos para Producao

| Arquivo | Funcao |
|---------|--------|
| `app.py` | Fabrica da aplicacao Flask |
| `config.py` | Configuracoes via variaveis de ambiente |
| `run.py` | Ponto de entrada (desenvolvimento) |
| `wsgi.py` | Ponto de entrada WSGI para producao (Gunicorn) |
| `requirements.txt` | Dependencias Python (inclui gunicorn) |
| `Procfile` | Comando de inicializacao para plataformas como Heroku/Render |
| `runtime.txt` | Versao do Python |
| `.env` | Variaveis de ambiente (NAO subir no Git) |
| `.env.production.example` | Exemplo de variaveis para producao |

### Banco de Dados

- SQLite (arquivo local `database/gamesinfo.db`)
- Persiste no plano gratuito do PythonAnywhere
- Backup automático a cada 24h via `auto_backup()`
- Endpoint manual: `POST /api/backup`

---

## 3. Variaveis de Ambiente

Crie um arquivo `.env` na raiz do projeto (NAO subir para o Git):

```
FLASK_APP=wsgi.py
FLASK_ENV=production
FLASK_DEBUG=0
SECRET_KEY=sua-chave-secreta-aleatoria-aqui
DATABASE_PATH=/home/seuusuario/GamesInfo/database/gamesinfo.db
RAWG_API_KEY=sua-chave-rawg-opcional
```

**Seguranca:**
- NUNCA exponha `SECRET_KEY` ou `RAWG_API_KEY` no frontend
- O arquivo `.env` esta no `.gitignore`
- As chaves de API so sao usadas no back-end

---

## 4. Passo a Passo para Publicacao no PythonAnywhere

### Passo 1: Crie a conta
1. Acesse https://www.pythonanywhere.com/
2. Crie uma conta gratuita ("Beginner account")
3. Confirme seu email e faca login

### Passo 2: Envie o codigo
No Bash console do PythonAnywhere:

```bash
cd ~
git clone https://github.com/PedroCoran/GamesInfo.git
cd GamesInfo
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Passo 3: Configure o arquivo .env
```bash
nano .env
```

Cole o seguinte (substitua `seuusuario` pelo seu nome de usuario do PythonAnywhere):

```
FLASK_APP=wsgi.py
FLASK_ENV=production
FLASK_DEBUG=0
SECRET_KEY=sua-chave-secreta-aleatoria
DATABASE_PATH=/home/seuusuario/GamesInfo/database/gamesinfo.db
RAWG_API_KEY=
```

Pressione `Ctrl+O`, depois `Enter` para salvar, e `Ctrl+X` para sair.

### Passo 4: Configure o Web App
1. No painel do PythonAnywhere, vá em **Web** → **Add a new web app**
2. Escolha **Manual configuration**
3. Escolha a versao do Python (ex: 3.10)
4. Clique em **Next** e depois **Finish**

### Passo 5: Configure o arquivo WSGI
Clique no link do arquivo WSGI (ex: `/var/www/seuusuario_pythonanywhere_com_wsgi.py`) e substitua todo o conteúdo por:

```python
import os
import sys

path = '/home/seuusuario/GamesInfo'
if path not in sys.path:
    sys.path.append(path)

os.environ['FLASK_APP'] = 'wsgi.py'
os.environ['FLASK_ENV'] = 'production'
os.environ['FLASK_DEBUG'] = '0'

from wsgi import application
```

Substitua `seuusuario` pelo seu nome de usuario do PythonAnywhere. Salve o arquivo.

### Passo 6: Recarregue o Web App
No painel Web, clique no botao **Reload** do seu aplicativo.

### Passo 7: Acesse o site
Sua URL sera algo como:
```
https://seuusuario.pythonanywhere.com
```

---

## 4. URL Propria e Dominio Personalizado

### URL gratuita do PythonAnywhere
`https://seuusuario.pythonanywhere.com`

### Dominio personalizado (futuro, requer plano pago)
1. Compre um dominio (ex: `gamesinfo.com.br`) em um registrador
2. No PythonAnywhere (plano pago), vá em **Web** → **Domains**
3. Adicione seu dominio e configure os DNS para apontar para os servidores do PythonAnywhere
4. Atualize `DATABASE_PATH` se necessario

---

## 5. Funcionamento na Producao

- O site funciona 24/7 sem depender do seu computador estar ligado
- Os dados sao salvos no banco SQLite local do servidor
- Backup automatico a cada 24 horas
- O nome do usuario e o tema sao persistidos no banco de dados
- Todas as funcionalidades (biblioteca, conquistas, chefes, progresso, pesquisa) funcionam normalmente

---

## 6. Como Atualizar o Site Futuramente

Consulte o arquivo `docs/COMO_ATUALIZAR.md` para instrucoes completas.

---

## 7. Limitações Conhecidas

| Limitacao | Detalhe |
|-----------|---------|
| 1 web app | Apenas um aplicativo ativo por conta gratuita |
| 100 MB storage | Espaco limitado para arquivos e banco de dados |
| Backup automatico | Apenas se o app estiver rodando (nao e um servico separado) |
| Sem SSL customizado | Usa o SSL padrao do PythonAnywhere (.pythonanywhere.com) |

---

## 8. Rotas da API

| Endpoint | Metodo | Descricao |
|----------|--------|-----------|
| `/` | GET | Pagina inicial (biblioteca) |
| `/game/<id>` | GET | Pagina individual do jogo |
| `/api/search?q=<termo>` | GET | Pesquisa inteligente de jogos |
| `/api/library` | GET/POST | Listar/adicionar jogos |
| `/api/library/<id>` | DELETE | Remover jogo da biblioteca |
| `/api/games/<id>/achievements` | GET/POST | Conquistas do jogo |
| `/api/achievements/<id>` | PUT/DELETE | Marcar/excluir conquista |
| `/api/games/<id>/bosses` | GET/POST | Chefes do jogo |
| `/api/bosses/<id>` | PUT/DELETE | Marcar/excluir chefe |
| `/api/games/<id>/progress` | GET | Calculo de progresso |
| `/api/games/<id>/notes` | POST | Salvar anotacoes |
| `/api/user/settings` | GET/POST | Nome e tema do usuario |
| `/api/backup` | POST | Criar backup do banco |
