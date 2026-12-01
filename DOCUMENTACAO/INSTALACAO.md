# GamesInfo - Instalacao

## 1. Dependencias

- Python 3.8 ou superior
- pip (gerenciador de pacotes Python)

Dependencias Python (requirements.txt):
- flask==3.0.0
- flask-cors==4.0.0
- requests==2.31.0
- python-dotenv==1.0.0

## 2. Instalacao

### Passo 1: Obter o projeto
Clone o repositorio ou extraia os arquivos do GamesInfo em uma pasta de sua escolha.

### Passo 2: Instalar dependencias
Abra o terminal/prompt de comando na pasta do projeto e execute:

```bash
pip install -r requirements.txt
```

### Passo 3: Configurar variaveis de ambiente
Copie o arquivo de exemplo:

```bash
copy .env.example .env
```

Edite o arquivo `.env` se desejar configurar:
- `SECRET_KEY`: Chave secreta para sessões (mude em produção)
- `RAWG_API_KEY`: Chave da API RAWG (opcional, para pesquisa avançada)
- `HOST` e `PORT`: Configuração do servidor (padrão: 127.0.0.1:5000)

### Passo 4: Inicializar o servidor
Execute:

```bash
python run.py
```

O servidor estará disponível em: http://127.0.0.1:5000

## 3. Configuracao

- Banco de dados: Criado automaticamente em `database/gamesinfo.db` na primeira execução
- Não é necessário instalar servidor de banco separado (SQLite é embutido)
- Para usar a API RAWG, obtenha uma chave gratuita em https://rawg.io/apidocs e adicione ao .env

## 4. Como Executar o GamesInfo

1. Abra o terminal na pasta do projeto
2. Execute `python run.py`
3. Abra o navegador em http://127.0.0.1:5000
4. Use a barra de pesquisa para buscar jogos
5. Adicione jogos à biblioteca
6. Gerencie conquistas, chefes e progresso em cada página de jogo

## 5. Requisitos de Sistema

- Sistema operacional: Windows, Linux ou macOS
- Navegador: Qualquer navegador desktop moderno (Chrome, Firefox, Edge, Safari)
- Memória RAM: Mínimo 256MB (recomendado 512MB)
- Espaço em disco: Mínimo 50MB
- Processador: Qualquer CPU de desktop (otimizado para hardware limitado)
