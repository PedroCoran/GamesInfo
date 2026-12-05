# GamesInfo - Guia de Deploy e Publicacao na Internet

Este guia ensina a publicar o GamesInfo na internet gratuitamente, com uma URL permanente,
para que voce possa acessar de qualquer navegador sem depender do seu computador estar ligado.

---

## 1. Tecnologias do Projeto

| Camada | Tecnologia |
|--------|------------|
| Back-end | Python + Flask (micro-framework leve) |
| Front-end | HTML5, CSS3, JavaScript puro (sem frameworks pesados) |
| Banco de dados | SQLite (arquivo local, sem servidor separado) |
| Servidor WSGI | Gunicorn (producao) |
| Comunicacao | API REST via JSON |

---

## 2. Plataforma de Hospedagem Recomendada

### PythonAnywhere (Gratuito - Recomendado)

- Plano gratuito: suporte a Flask, SQLite, 1 web app, 100 MB de armazenamento
- URL gratuita: `seunome.pythonanywhere.com`
- Ideal para iniciantes e projetos leves
- Site: https://www.pythonanywhere.com

### Render (Gratuito)

- Plano gratuito: suporte a Python/Flask, web services
- URL gratuita: `seuapp.onrender.com`
- O plano gratuito pode "hibernar" apos inatividade (primeiro acesso demora alguns segundos)
- Site: https://render.com

---

## 3. Passo a Passo no PythonAnywhere (Recomendado)

### Passo 1: Crie a conta

1. Acesse https://www.pythonanywhere.com/
2. Crie uma conta gratuita ("Beginner account")
3. Confirme seu email e faça login

### Passo 2: Envie o código do projeto

No PythonAnywhere, abra o **Bash console** e execute:

```bash
# Entre no diretorio home
cd ~

# Clone o repositorio do GitHub
git clone https://github.com/PedroCoran/GamesInfo.git

# Entre na pasta do projeto
cd GamesInfo

# Crie o ambiente virtual
python3 -m venv venv

# Ative o ambiente virtual
source venv/bin/activate

# Instale as dependencias
pip install -r requirements.txt
```

### Passo 3: Configure o arquivo de ambiente

No PythonAnywhere, crie o arquivo `.env`:

```bash
nano .env
```

Cole o seguinte conteúdo (altere `SECRET_KEY` para algo aleatório):

```
FLASK_APP=wsgi.py
FLASK_ENV=production
FLASK_DEBUG=0
SECRET_KEY=sua-chave-secreta-aleatoria-aqui
DATABASE_PATH=/home/seunomedeusuario/GamesInfo/database/gamesinfo.db
RAWG_API_KEY=
```

Pressione `Ctrl+O`, depois `Enter` para salvar, e `Ctrl+X` para sair.

> **Substitua** `seunomedeusuario` pelo seu nome de usuário do PythonAnywhere.

### Passo 4: Configure o Web App no painel

1. No painel do PythonAnywhere, vá em **Web** → **Add a new web app**
2. Escolha **Manual configuration** (não use o wizard rápido)
3. Escolha a versão do Python (ex: 3.10)
4. Clique em **Next** e depois **Finish**

### Passo 5: Configure o WSGI

No painel Web, clique no link do arquivo WSGI (algo como `/var/www/seunome_pythonanywhere_com_wsgi.py`).

Substitua todo o conteúdo por:

```python
import os
import sys

# Caminho para o projeto
path = '/home/seunomedeusuario/GamesInfo'
if path not in sys.path:
    sys.path.append(path)

# Variaveis de ambiente
os.environ['FLASK_APP'] = 'wsgi.py'
os.environ['FLASK_ENV'] = 'production'
os.environ['FLASK_DEBUG'] = '0'

from wsgi import application
```

> **Substitua** `seunomedeusuario` pelo seu nome de usuário do PythonAnywhere.

Salve o arquivo.

### Passo 6: Configure o caminho do banco de dados

No mesmo painel Web, vá na seção **WSGI configuration file** e certifique-se de que o `DATABASE_PATH` aponte para um caminho válido no seu usuário do PythonAnywhere.

Alternativamente, edite o arquivo `.env` com o caminho correto:

```
DATABASE_PATH=/home/seunomedeusuario/GamesInfo/database/gamesinfo.db
```

### Passo 7: Recarregue o Web App

No painel Web, clique no botão **Reload** (recarregar) do seu aplicativo.

### Passo 8: Acesse o site

Sua URL será algo como:
```
https://seunomedeusuario.pythonanywhere.com
```

Abra essa URL no navegador e o GamesInfo estará online!

---

## 4. Passo a Passo no Render (Alternativa)

### Passo 1: Crie a conta

1. Acesse https://render.com/
2. Crie uma conta gratuita (pode usar conta do GitHub)

### Passo 2: Conecte o repositório

1. Clique em **New +** → **Web Service**
2. Conecte sua conta do GitHub
3. Selecione o repositório `PedroCoran/GamesInfo`
4. Dê um nome ao serviço (ex: `gamesinfo`)

### Passo 3: Configure o build

No Render, configure as seguintes opções:

- **Runtime**: Python 3
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `gunicorn wsgi:application`
- **Instance Type**: Free

### Passo 4: Variáveis de ambiente

No Render, vá em **Environment Variables** e adicione:

| Chave | Valor |
|-------|-------|
| `FLASK_ENV` | `production` |
| `FLASK_DEBUG` | `0` |
| `SECRET_KEY` | `uma-chave-secreta-aleatoria` |
| `DATABASE_PATH` | `/var/data/gamesinfo.db` |

> No Render gratuito, o sistema de arquivos é efêmero. Os dados do SQLite serão perdidos quando o serviço reiniciar. Para persistência, considere o plano pago ou use o PythonAnywhere.

### Passo 5: Deploy

Clique em **Create Web Service**. O Render fará o build e deploy automaticamente.

Sua URL será algo como:
```
https://gamesinfo.onrender.com
```

---

## 5. Banco de Dados e Persistencia

O GamesInfo usa SQLite, que armazena tudo em um único arquivo (`database/gamesinfo.db`).

### No PythonAnywhere (plano gratuito)

O banco persiste normalmente no sistema de arquivos permanente do PythonAnywhere.

### No Render (plano gratuito)

O sistema de arquivos é resetado a cada deploy/reinício. Para manter os dados, você teria que:

1. Fazer backup manual do banco antes de cada reinício
2. Ou usar o plano pago com disco persistente

**Recomendação:** Use o PythonAnywhere para este projeto, pois o SQLite persiste no plano gratuito.

---

## 6. Seguranca

### Variaveis de ambiente

Nunca commite senhas ou chaves no Git. O arquivo `.env` está no `.gitignore`.

| Variavel | Descricao | Obrigatorio? |
|----------|-----------|--------------|
| `SECRET_KEY` | Chave secreta do Flask (sessoes, CSRF) | Sim |
| `DATABASE_PATH` | Caminho para o arquivo .db | Sim (em producao) |
| `RAWG_API_KEY` | Chave da API RAWG (opcional) | Nao |

### Headers de seguranca ja configurados

O `app.py` ja inclui:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: no-referrer`

### Chaves de API

Nunca exponha `RAWG_API_KEY` no frontend. Ela so é usada no back-end via variável de ambiente.

---

## 7. Desempenho e Otimizacao

- Sem frameworks front-end pesados (React, Vue, etc.)
- CSS puro, minificado por necessidade minima
- Poucas animacoes (somente fade-in e transicoes de 0.2s)
- Imagens otimizadas (placeholder SVG leve)
- Carregamento sob demanda
- JavaScript leve e modular

O site funciona bem em computadores antigos e navegadores desktop.

---

## 8. URL Própria e Domínio Personalizado

### URL gratuita

- PythonAnywhere: `https://seunome.pythonanywhere.com`
- Render: `https://seuapp.onrender.com`

### Domínio personalizado (futuro)

1. Compre um domínio (ex: `gamesinfo.com.br`) em um registro de domínio
2. No PythonAnywhere (plano pago), vá em **Web** → **Domains** e adicione seu domínio
3. Configure os DNS do seu domínio para apontar para os servidores do PythonAnywhere
4. Atualize a variável de ambiente `DATABASE_PATH` se necessário

---

## 9. Testes apos o Deploy

Após publicar, verifique:

- [ ] Página inicial carrega corretamente
- [ ] Barra de pesquisa exibe sugestões ao digitar (ex: "zelda")
- [ ] Adicionar jogo à biblioteca funciona
- [ ] Página individual do jogo abre (`/game/1`)
- [ ] Marcar conclusão de conquista funciona
- [ ] Marcar chefe como derrotado funciona
- [ ] Barra de progresso calcula e exibe corretamente
- [ ] Dados persistem após fechar o navegador e reabrir

---

## 10. Resumo de Arquivos para Producao

| Arquivo | Função |
|---------|--------|
| `wsgi.py` | Ponto de entrada WSGI para Gunicorn |
| `Procfile` | Comando de inicialização (Render/Heroku) |
| `runtime.txt` | Versão do Python (PythonAnywhere/Heroku) |
| `requirements.txt` | Dependências (inclui `gunicorn`) |
| `.env` | Variáveis de ambiente (não subir no Git) |
| `.env.production.example` | Exemplo de variáveis para produção |
| `app.py` | Aplicação Flask com headers de segurança |
| `test_app.py` | Suíte de testes automatizados |
| `frontend/static/js/sw.js` | Service Worker para cache e offline |
| `frontend/static/js/game.js` | Lógica da página individual do jogo |

---

## 11. Novas Funcionalidades de Produção

### Service Worker (Cache e Offline)

O arquivo `sw.js` armazena em cache todos os assets estáticos (CSS, JS, imagens). Isso permite:

- Carregamento mais rápido em visitas subsequentes
- Funcionamento parcial offline (assets já visitados)
- Menor consumo de dados

O Service Worker é registrado automaticamente em `index.html` e `game.html`.

### Backup Automático

Ao iniciar o aplicativo em produção, a função `auto_backup()` verifica se existe um backup recente (menos de 24 horas). Se não houver, cria um automaticamente. Também há um endpoint manual:

```bash
POST /api/backup
```

### Testes Automatizados

Execute antes do deploy para validar o funcionamento:

```bash
python test_app.py
```

---

## 12. Comandos Rápidos (PythonAnywhere Bash)

```bash
cd ~/GamesInfo
source venv/bin/activate
pip install -r requirements.txt
python -c "from app import create_app; create_app('production')"
```

Ou simplesmente recarregue o Web App no painel do PythonAnywhere.

---

## 12. Suporte

Se encontrar erros no PythonAnywhere, verifique:
- **Error log**: Painel Web → Log files → Error log
- **Server log**: Painel Web → Log files → Server log
- Certifique-se de que o `DATABASE_PATH` aponta para um diretório existente e gravável