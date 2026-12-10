/** GamesInfo - Controlador Principal
 * Navegacao entre views, tema e inicializacao (sem sistema de contas)
 */

let weights = { achievements: 50, bosses: 50 };
let farms = [];
let minecraftWorlds = [];

// IndexedDB para armazenamento de mundos e farms
const DB_NAME = 'GamesInfoDB';
const DB_VERSION = 1;

// Inicializacao da pagina principal
function initMain() {
    initNav();

    // Sem sistema de contas - mostra a pagina Menu por padrao
    document.getElementById('view-menu').classList.add('active');

    // Inicializa busca no cabeçalho
    initHeaderSearch();

    // Renderiza conteudo inicial
    renderHome();
    renderLibrary();
    renderWorlds();
    renderFarms();
    applyTheme();

    // Inicializa input de farm
    initFarmInput();
}

// ===== NAVEGACAO ENTRE VIEWS =====
function initNav() {
    const buttons = document.querySelectorAll('.nav-btn');

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.dataset.view;

            // Remove active de todos
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));

            // Ativa selecionado
            btn.classList.add('active');
            const target = document.getElementById('view-' + view);
            if (target) target.classList.add('active');

            // Renderiza conteudo especifco
            if (view === 'library') {
                loadLibrary();
            }
            if (view === 'worlds') {
                loadMinecraftWorlds();
                loadFarms();
            }
            if (view === 'menu') {
                renderHome();
            }
        });
    });
}

// Busca no cabeçalho
function initHeaderSearch() {
    const input = document.getElementById('globalSearch');
    const container = document.getElementById('search-suggestions');
    let timer = null;
    let abortCtrl = null;

    if (!input || !container) return;

    input.addEventListener('input', (e) => {
        clearTimeout(timer);
        const query = e.target.value.trim();

        if (query.length < 2) {
            container.innerHTML = '';
            container.style.display = 'none';
            return;
        }

        if (abortCtrl) abortCtrl.abort();
        abortCtrl = new AbortController();

        timer = setTimeout(async () => {
            try {
                const response = await GamesAPI.search(query);
                const items = response.results || [];
                renderHeaderSuggestions(items);
            } catch (err) {
                if (err.name === 'AbortError') return;
                console.error('Erro na busca:', err);
            }
        }, 300);
    });

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const q = input.value.trim();
            if (q) {
                document.getElementById('pageSearch').value = q;
                performPageSearch(q);
                showView('search');
            }
        }
        if (e.key === 'Escape') {
            container.innerHTML = '';
            container.style.display = 'none';
            input.value = '';
        }
    });

    document.addEventListener('click', (e) => {
        if (!input.contains(e.target) && !container.contains(e.target)) {
            container.innerHTML = '';
            container.style.display = 'none';
        }
    });

    function renderHeaderSuggestions(items) {
        container.innerHTML = '';
        if (!items || items.length === 0) {
            container.innerHTML = '<div class="suggestion-item" style="cursor:default; color: var(--muted); padding: 10px 14px;">Nenhum jogo encontrado</div>';
            container.style.display = 'block';
            return;
        }
        items.forEach((game) => {
            const item = document.createElement('div');
            item.className = 'suggestion-item';
            const cover = game.cover_url || '/static/images/placeholder.svg';
            const meta = [];
            if (game.release_date) meta.push(game.release_date);
            if (game.platforms && game.platforms.length) meta.push(game.platforms.join(', '));
            item.innerHTML =
                '<img src="' + cover + '" class="suggestion-cover" alt="' + escapeHtml(game.name) + '" onerror="this.src=\'/static/images/placeholder.svg\'">' +
                '<div class="suggestion-info">' +
                '<div class="suggestion-name">' + escapeHtml(game.name) + '</div>' +
                '<div class="suggestion-meta">' + meta.join('  |  ') + '</div>' +
                '</div>';
            item.addEventListener('click', () => {
                input.value = game.name;
                container.innerHTML = '';
                container.style.display = 'none';
                addGameToLibraryFromHeader(game);
            });
            container.appendChild(item);
        });
        container.style.display = 'block';
    }
}

// --- HOME / MENU ---
function renderHome() {
    document.getElementById('statGames').textContent = data.games.length;
    document.getElementById('statDone').textContent = data.games.filter(g => g.progress >= 100).length;
    document.getElementById('statWorlds').textContent = data.worlds.length;

    const recent = data.games.slice(-3).reverse();
    const recentGrid = document.getElementById('recentGames');
    if (recent.length > 0) {
        recentGrid.innerHTML = recent.map(gameCard).join('');
    } else {
        recentGrid.innerHTML = '<div class="empty" style="grid-column:1/-1;min-height:150px"><div class="empty-icon">🎮</div><h3>Sua biblioteca está esperando</h3><p>Adicione seu primeiro jogo para acompanhar sua jornada.</p></div>';
    }
}

// ===== BIBLIOTECA =====
async function loadLibrary() {
    const grid = document.getElementById('library-grid');
    const empty = document.getElementById('library-empty');
    const countEl = document.getElementById('libraryCount');
    if (!grid) return;

    try {
        grid.innerHTML = '';
        empty.hidden = true;

        const response = await LibraryAPI.getLibrary();
        const games = response.games || [];

        if (countEl) countEl.textContent = games.length + ' ' + (games.length !== 1 ? 'jogos' : 'jogo');

        if (games.length === 0) {
            empty.hidden = false;
            return;
        }

        games.forEach(game => {
            grid.appendChild(createGameCard(game));
        });
    } catch (error) {
        console.error('Erro ao carregar biblioteca:', error);
    }
}

function createGameCard(game) {
    const card = document.createElement('article');
    card.className = 'game-card';
    const cover = game.cover_url || '/static/images/placeholder.svg';
    const progress = game.overall_percentage !== null ? Math.round(game.overall_percentage) : 0;

    card.innerHTML = `
        <div class="game-cover">
            <img src="${cover}" alt="Capa de ${escapeHtml(game.name)}" onerror="this.src='/static/images/placeholder.svg'">
        </div>
        <div class="game-top">
            <h3>${escapeHtml(game.name)}</h3>
            <span class="pill">${progress >= 100 ? 'Concluído' : 'Em andamento'}</span>
        </div>
        ${game.release_date ? '<div class="game-meta">' + escapeHtml(game.release_date) + '</div>' : ''}
        <div class="progress-track"><div class="progress-fill" style="width: ${progress}%"></div></div>
        <div class="progress-caption"><span>Progresso</span><strong>${progress}%</strong></div>
        <div class="toolbar" style="margin-top:14px">
            <button class="btn btn-secondary" data-game-id="${game.id}" style="flex:1;font-size:11px;padding:8px">Atualizar progresso</button>
            <button class="btn btn-quiet" data-remove-game="${game.id}" title="Remover jogo" style="padding:7px 10px">×</button>
        </div>
    `;
    return card;
}

// --- MODAL DE ADICIONAR JOGO ---
const gameModal = document.getElementById('gameModal');
const gameNameInput = document.getElementById('gameName');
const gameYearInput = document.getElementById('gameYear');
const gameProgressInput = document.getElementById('gameProgress');

function openModal(name = '') {
    gameNameInput.value = name;
    gameYearInput.value = '';
    gameProgressInput.value = 0;
    gameModal.classList.add('open');
    gameNameInput.focus();
}

function closeModal() {
    gameModal.classList.remove('open');
}

document.getElementById('cancelGame').addEventListener('click', closeModal);
gameModal.addEventListener('click', (e) => { if (e.target.id === 'gameModal') closeModal(); });
document.getElementById('saveGame').addEventListener('click', () => {
    addGame(gameNameInput.value, gameYearInput.value, gameProgressInput.value);
    closeModal();
});
gameNameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') document.getElementById('saveGame').click(); });

async function addGame(name, year = '', progress = 0) {
    name = name.trim();
    if (!name) return showToast('Digite o nome do jogo.');
    if (data.games.some(g => g.name.toLowerCase() === name.toLowerCase())) return toast('Esse jogo já está na biblioteca.');
    data.games.push({ id: Date.now() + Math.random(), name, year, progress: Math.max(0, Math.min(100, Number(progress) || 0)) });
    saveData();
    renderLibrary();
    renderHome();
    toast('Jogo adicionado à biblioteca.');
}

// --- WORLD'S (MINECRAFT) ---
async function loadMinecraftWorlds() {
    const grid = document.getElementById('worldList');
    if (!grid) return;

    try {
        let worlds = [];
        const db = await initMinecraftDB();
        if (db === 'localStorage') {
            const stored = localStorage.getItem('gamesinfo_worlds');
            worlds = stored ? JSON.parse(stored) : [];
        } else {
            worlds = await dbGetAll(db, 'worlds');
            db.close();
        }
        renderWorlds(worlds);
    } catch (error) {
        console.error('Erro ao carregar mundos:', error);
    }
}

function renderWorlds(worlds) {
    const grid = document.getElementById('worldList');
    if (!grid) return;

    grid.innerHTML = '';

    if (worlds.length === 0) {
        grid.innerHTML = '<p class="muted" style="font-size:12px">Nenhum mundo registrado.</p>';
        return;
    }

    worlds.forEach((w, i) => {
        const item = document.createElement('div');
        item.className = 'world-item';
        item.innerHTML = '<span>🌍 ' + escapeHtml(w) + '</span><button class="btn btn-quiet" data-remove-world="' + i + '" style="padding:4px 8px">Remover</button>';
        grid.appendChild(item);
    });
}

// --- FARMS ---
async function loadFarms() {
    const list = document.getElementById('farmList');
    if (!list) return;

    try {
        let farmItems = [];
        const db = await initMinecraftDB();
        if (db === 'localStorage') {
            const stored = localStorage.getItem('gamesinfo_farms');
            farmItems = stored ? JSON.parse(stored) : [];
        } else {
            farmItems = await dbGetAll(db, 'farms');
            db.close();
        }
        farms = farmItems;
        renderFarms(farmItems);
    } catch (error) {
        console.error('Erro ao carregar farms:', error);
    }
}

function renderFarms(farmItems) {
    const list = document.getElementById('farmList');
    if (!list) return;

    list.innerHTML = '';

    if (farmItems.length === 0) {
        list.innerHTML = '<p class="muted" style="font-size:12px">Nenhuma farm adicionada.</p>';
        return;
    }

    farmItems.forEach((farm) => {
        const div = document.createElement('div');
        div.className = 'farm-item';
        div.id = 'farm-' + (farm.id || farm.tempId || Date.now());

        const isChecked = farm.completed ? 'checked' : '';
        const checkMark = farm.completed ? '✓' : '';
        const dificuldadeClass = farm.dificuldade ? farm.dificuldade.toLowerCase() : '';
        const dificuldadeHtml = farm.dificuldade ? '<div class="farm-dificuldade ' + dificuldadeClass + '">' + farm.dificuldade + '</div>' : '';
        const descricaoHtml = farm.descricao ? '<div class="farm-descricao">' + escapeHtml(farm.descricao) + '</div>' : '';

        div.innerHTML = `
            <div class="farm-checkbox ${isChecked}" onclick="toggleFarm('${div.id}')" title="${farm.completed ? 'Desmarcar como concluída' : 'Marcar como concluída'}">${checkMark}</div>
            <div class="farm-content">
                <div class="farm-name">${escapeHtml(farm.name)}</div>
                ${farm.dificuldade ? '<div class="farm-dificuldade ' + dificuldadeClass + '">' + farm.dificuldade + '</div>' : ''}
                ${descricaoHtml}
            </div>
            <div class="farm-actions">
                <button class="icon-btn btn-detalhes" onclick="abrirDetalhesFarm('${div.id}')" title="Detalhes">Detalhes</button>
                <button class="icon-btn btn-excluir" onclick="removeFarmField('${div.id}')" title="Excluir">✕</button>
            </div>
        `;
        list.appendChild(div);
    });
}

function addFarmFromInput() {
    const input = document.getElementById('farmName');
    if (!input) return;

    const name = input.value.trim();

    if (!name) {
        showToast('Digite um nome para a farm', 'error');
        return;
    }

    if (farms.some(f => f.name.toLowerCase() === name.toLowerCase())) {
        showToast('Esta farm já foi cadastrada', 'warning');
        return;
    }

    addFarmToDB(name);
    input.value = '';
    input.focus();
}

async function addFarmToDB(name) {
    try {
        const db = await initMinecraftDB();
        const farmData = {
            name: name,
            completed: false,
            dificuldade: '',
            descricao: '',
            createdAt: new Date().toISOString()
        };

        if (db === 'localStorage') {
            const stored = localStorage.getItem('gamesinfo_farms');
            let farmItems = stored ? JSON.parse(stored) : [];
            farmItems.push(farmData);
            localStorage.setItem('gamesinfo_farms', JSON.stringify(farmItems));
            farms = farmItems;
        } else {
            await dbAdd(db, 'farms', farmData);
            const updated = await dbGetAll(db, 'farms');
            farms = updated;
            db.close();
        }

        renderFarms(farms);
        showToast('Farm adicionada com sucesso', 'success');
    } catch (error) {
        console.error('Erro ao adicionar farm:', error);
        showToast('Erro ao adicionar farm', 'error');
    }
}

function initFarmInput() {
    const input = document.getElementById('farm-cadastro-input');
    if (!input) return;

    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addFarmFromInput();
        }
    });
}

// Marcar/desmarcar farm como concluída
async function toggleFarm(divId) {
    const div = document.getElementById(divId);
    if (!div) return;

    const farmId = div.id.replace('farm-', '');
    const farm = farms.find(f => f.id == farmId || f.tempId === divId);

    if (!farm) return;

    const newCompleted = !farm.completed;

    try {
        const db = await initMinecraftDB();
        if (db === 'localStorage') {
            const stored = localStorage.getItem('gamesinfo_farms');
            let farmItems = stored ? JSON.parse(stored) : [];
            const item = farmItems.find(f => f.id === farm.id || f.tempId === divId);
            if (item) {
                item.completed = newCompleted;
                localStorage.setItem('gamesinfo_farms', JSON.stringify(farmItems));
                farms = farmItems;
            }
        } else {
            const existing = await dbGetAll(db, 'farms');
            const match = existing.find(f => f.id == farmId || f.tempId === divId);
            if (match) {
                match.completed = newCompleted;
                await dbAdd(db, 'farms', match);
            }
            const updated = await dbGetAll(db, 'farms');
            farms = updated;
            db.close();
        }

        renderFarms(farms);
    } catch (error) {
        console.error('Erro ao alternar farm:', error);
    }
}

// Abrir modal de detalhes da farm
function abrirDetalhesFarm(divId) {
    const div = document.getElementById(divId);
    if (!div) return;

    const farmId = div.id.replace('farm-', '');
    const farm = farms.find(f => f.id == farmId || f.tempId === divId);

    if (!farm) return;

    const modal = document.createElement('div');
    modal.className = 'farm-detalhes-modal';
    modal.innerHTML = `
        <div class="farm-detalhes-content">
            <div class="farm-detalhes-header">
                <h3>Detalhes da Farm</h3>
                <button class="icon-btn" onclick="fecharDetalhesFarm()" title="Fechar">✕</button>
            </div>
            <div class="farm-detalhes-body">
                <div class="farm-detalhes-nome">
                    <label>Nome da Farm:</label>
                    <input type="text" id="detalhes-farm-nome" value="${escapeHtml(farm.name)}" readonly>
                </div>
                <div class="farm-detalhes-descricao">
                    <label>Descrição:</label>
                    <textarea id="detalhes-farm-descricao" rows="4">${escapeHtml(farm.descricao || '')}</textarea>
                </div>
                <div class="farm-detalhes-dificuldade">
                    <label>Dificuldade:</label>
                    <div class="dificuldade-opcoes">
                        <button type="button" class="dificuldade-btn ${farm.dificuldade === 'Fácil' ? 'selecionado' : ''}" onclick="selecionarDificuldade(this, 'Fácil')" data-dificuldade="Fácil">Fácil</button>
                        <button type="button" class="dificuldade-btn ${farm.dificuldade === 'Médio' ? 'selecionado' : ''}" onclick="selecionarDificuldade(this, 'Médio')" data-dificuldade="Médio">Médio</button>
                        <button type="button" class="dificuldade-btn ${farm.dificuldade === 'Difícil' ? 'selecionado' : ''}" onclick="selecionarDificuldade(this, 'Difícil')" data-dificuldade="Difícil">Difícil</button>
                    </div>
                    <input type="hidden" id="detalhes-farm-dificuldade-valor" value="${farm.dificuldade || ''}">
                </div>
            </div>
            <div class="farm-detalhes-footer">
                <button class="btn btn-secondary" onclick="fecharDetalhesFarm()">Cancelar</button>
                <button class="btn btn-primary" onclick="salvarDetalhesFarm('${div.id}')">Salvar</button>
            </div>
        </div>
    `;
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100%';
    modal.style.height = '100%';
    modal.style.backgroundColor = 'rgba(0,0,0,0.7)';
    modal.style.display = 'flex';
    modal.style.justifyContent = 'center';
    modal.style.alignItems = 'center';
    modal.style.zIndex = '3000';
    modal.id = 'farm-detalhes-modal';
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) fecharDetalhesFarm();
    });
}

let detalhesFarmDivIdAtual = '';

function selecionarDificuldade(btn, dificuldade) {
    const botoes = btn.parentElement.querySelectorAll('.dificuldade-btn');
    botoes.forEach(b => b.classList.remove('selecionado'));
    btn.classList.add('selecionado');
    document.getElementById('detalhes-farm-dificuldade-valor').value = dificuldade;
}

function fecharDetalhesFarm() {
    const modal = document.getElementById('farm-detalhes-modal');
    if (modal) modal.remove();
    detalhesFarmDivIdAtual = '';
}

async function salvarDetalhesFarm(divId) {
    const nomeInput = document.getElementById('detalhes-farm-nome');
    const descricaoInput = document.getElementById('detalhes-farm-descricao');
    const dificuldadeInput = document.getElementById('detalhes-farm-dificuldade-valor');

    const nome = nomeInput.value.trim();
    const descricao = descricaoInput.value.trim();
    const dificuldade = dificuldadeInput.value.trim();

    if (!nome) {
        showToast('Digite um nome para a farm', 'error');
        return;
    }

    try {
        const db = await initMinecraftDB();
        if (db === 'localStorage') {
            const stored = localStorage.getItem('gamesinfo_farms');
            let farmItems = stored ? JSON.parse(stored) : [];
            const item = farmItems.find(f => f.id == divId.replace('farm-', '') || f.tempId === divId);
            if (item) {
                item.nome = nome;
                item.descricao = descricao;
                item.dificuldade = dificuldade;
                localStorage.setItem('gamesinfo_farms', JSON.stringify(farmItems));
                farms = farmItems;
            }
        } else {
            const existing = await dbGetAll(db, 'farms');
            const match = existing.find(f => f.id == divId.replace('farm-', '') || f.tempId === divId);
            if (match) {
                match.nome = nome;
                match.descricao = descricao;
                match.dificuldade = dificuldade;
                await dbAdd(db, 'farms', match);
            }
            const updated = await dbGetAll(db, 'farms');
            farms = updated;
            db.close();
        }

        renderFarms(farms);
        fecharDetalhesFarm();
        showToast('Detalhes salvos com sucesso', 'success');
    } catch (error) {
        console.error('Erro ao salvar detalhes:', error);
        showToast('Erro ao salvar detalhes', 'error');
    }
}

// Remover farm
async function removeFarmField(divId) {
    const div = document.getElementById(divId);
    if (!div) return;

    if (!confirm('Tem certeza que deseja remover esta farm?')) return;

    try {
        const db = await initMinecraftDB();
        if (db === 'localStorage') {
            const stored = localStorage.getItem('gamesinfo_farms');
            let farmItems = stored ? JSON.parse(stored) : [];
            farmItems = farmItems.filter(f => f.tempId !== divId);
            localStorage.setItem('gamesinfo_farms', JSON.stringify(farmItems));
            farms = farmItems;
        } else {
            const existing = await dbGetAll(db, 'farms');
            const match = existing.find(f => f.tempId === divId);
            if (match) {
                await dbDelete(db, 'farms', match.id);
            }
            const updated = await dbGetAll(db, 'farms');
            farms = updated;
            db.close();
        }
        div.remove();
    } catch (error) {
        console.error('Erro ao remover farm:', error);
    }
}

// --- PESQUISA DE JOGOS ---
function performPageSearch(q) {
    const container = document.getElementById('searchResults');
    if (!container) return;

    const catalog = [
        'Minecraft', 'Stardew Valley', 'Terraria', 'Hollow Knight',
        'The Witcher 3: Wild Hunt', 'Elden Ring', 'Celeste', 'Hades',
        'Portal 2', 'Red Dead Redemption 2', 'God of War', 'Cyberpunk 2077'
    ];

    const found = q
        ? catalog.filter(n => n.toLowerCase().includes(q.toLowerCase()) && !data.games.some(g => g.name.toLowerCase() === n.toLowerCase())).slice(0, 6)
        : [];

    container.innerHTML = found.map(n =>
        `<div class="result"><div><strong>${escapeHtml(n)}</strong><small>Sugestão de jogo</small></div><button class="btn btn-secondary" data-add-title="${escapeHtml(n)}">Adicionar</button></div>`
    ).join('') + (q
        ? `<div class="result"><div><strong>Adicionar “${escapeHtml(q)}”</strong><small>Registrar título personalizado</small></div><button class="btn btn-primary" data-add-title="${escapeHtml(q)}">＋ Adicionar</button></div>`
        : '');
}

// --- DADOS E PERSISTÊNCIA ---
const KEY = 'gamesinfo-minimal-v1';
let data = { games: [], worlds: [], farms: [], theme: 'black' };

try {
    data = { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
} catch { data = { ...defaults }; }

const defaults = { games: [], worlds: [], farms: [], theme: 'black' };

function saveData() {
    localStorage.setItem(KEY, JSON.stringify(data));
}

function applyTheme() {
    document.body.classList.remove('light', 'brown');
    if (data.theme !== 'black') document.body.classList.add(data.theme);
    document.querySelectorAll('[data-theme]').forEach(b => {
        b.classList.toggle('selected', b.dataset.theme === data.theme);
    });
}

// --- EVENTOS GLOBAIS ---
document.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add-title]');
    if (add) {
        addGame(add.dataset.addTitle);
        document.getElementById('globalSearch').value = '';
        document.getElementById('pageSearch').value = '';
        document.getElementById('searchResults').innerHTML = '';
    }

    const remove = e.target.closest('[data-remove-game]');
    if (remove) {
        data.games = data.games.filter(g => String(g.id) !== remove.dataset.removeGame);
        saveData();
        renderLibrary();
        renderHome();
        showToast('Jogo removido.');
    }

    const progress = e.target.closest('[data-game-id]');
    if (progress) {
        const g = data.games.find(x => String(x.id) === progress.dataset.gameId);
        if (g) {
            const val = prompt('Novo progresso (0 a 100):', g.progress);
            if (val !== null && val.trim() !== '' && Number.isFinite(Number(val))) {
                g.progress = Math.max(0, Math.min(100, Math.round(Number(val))));
                saveData();
                renderLibrary();
                renderHome();
                showToast('Progresso atualizado.');
            }
        }
    }

    const rw = e.target.closest('[data-remove-world]');
    if (rw) {
        data.worlds.splice(Number(rw.dataset.removeWorld), 1);
        saveData();
        renderWorlds();
        renderHome();
    }

    const rf = e.target.closest('[data-remove-farm]');
    if (rf) {
        data.farms.splice(Number(rf.dataset.removeFarm), 1);
        saveData();
        renderFarms(farms);
        showToast('Farm excluída.');
    }
});

document.querySelectorAll('[data-theme]').forEach(b => {
    b.addEventListener('click', () => {
        data.theme = b.dataset.theme;
        saveData();
        applyTheme();
    });
});

document.getElementById('exportData').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'gamesinfo-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Backup preparado.');
});

document.getElementById('clearData').addEventListener('click', () => {
    if (confirm('Tem certeza de que deseja apagar jogos, mundos e farms salvos neste navegador?')) {
        data = { ...defaults };
        saveData();
        applyTheme();
        renderHome();
        renderLibrary();
        renderWorlds();
        showToast('Dados locais apagados.');
    }
});

// Inicializa aplicacao
document.addEventListener('DOMContentLoaded', () => {
    applyTheme();
    renderHome();
    renderLibrary();
    renderWorlds();
});

// Exporta funcoes globais
window.initMain = initMain;
window.setTheme = setTheme;
window.selectTheme = selectTheme;
window.saveWeights = saveWeights;
window.createBackup = createBackup;
window.loadTheme = loadTheme;
window.loadSettingsUI = loadSettingsUI;
window.showAddAchievementForm = showAddAchievementForm;
window.hideAddAchievementForm = hideAddAchievementForm;
window.addAchievement = addAchievement;
window.showAddBossForm = showAddBossForm;
window.hideAddBossForm = hideAddBossForm;
window.addBoss = addBoss;
window.updateUserDisplay = updateUserDisplay;
window.importMinecraftWorld = importMinecraftWorld;
window.importMinecraftWorldZip = importMinecraftWorldZip;
window.removeMinecraftWorld = removeMinecraftWorld;
window.loadMinecraftWorlds = loadMinecraftWorlds;
window.loadFarms = loadFarms;
window.addFarmFromInput = addFarmFromInput;
window.initFarmInput = initFarmInput;
window.toggleFarm = toggleFarm;
window.removeFarmField = removeFarmField;
window.abrirDetalhesFarm = abrirDetalhesFarm;
window.fecharDetalhesFarm = fecharDetalhesFarm;
window.salvarDetalhesFarm = salvarDetalhesFarm;
window.selecionarDificuldade = selecionarDificuldade;
window.showView = showView;
window.renderHome = renderHome;
window.renderLibrary = renderLibrary;
window.renderWorlds = renderWorlds;
window.renderFarms = renderFarms;
window.saveData = saveData;