/** GamesInfo - Controlador Principal
 * Navegacao entre views, tema e inicializacao (sem sistema de contas)
 */

let weights = { achievements: 50, bosses: 50 };

// ===== NAVEGACAO ENTRE VIEWS =====
function initNav() {
    const buttons = document.querySelectorAll('.nav-item');

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.dataset.view;

            // Remove active de todos
            document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));

            // Ativa selecionado
            btn.classList.add('active');
            const target = document.getElementById('view-' + view);
            if (target) target.classList.add('active');

            // Carrega dados se for a biblioteca
            if (view === 'library' && typeof loadLibrary === 'function') {
                loadLibrary();
            }

            // Carrega configuracoes se for a aba de configuracoes
            if (view === 'settings') {
                if (typeof loadSettingsUI === 'function') {
                    loadSettingsUI();
                }
            }

            // Carrega mundos se for a aba de mundos
            if (view === 'mundo') {
                if (typeof loadMinecraftWorlds === 'function') {
                    loadMinecraftWorlds();
                }
                if (typeof loadFarms === 'function') {
                    loadFarms();
                }
                if (typeof initFarmInput === 'function') {
                    initFarmInput();
                }
            }
        });
    });
}

// Inicializacao da pagina principal (sem autenticacao)
function initMain() {
    initNav();

    // Sem sistema de contas - mostra a pagina Menu por padrao
    document.getElementById('view-menu').classList.add('active');

    // Inicializa busca no cabeçalho
    initHeaderSearch();
}

// Busca no cabeçalho
function initHeaderSearch() {
    const input = document.getElementById('header-search-input');
    const suggestionsContainer = document.getElementById('header-search-suggestions');
    const loadingContainer = document.getElementById('header-search-loading');
    let debounceTimer = null;
    let abortController = null;

    if (!input || !suggestionsContainer) return;

    input.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        const query = e.target.value.trim();

        if (query.length < 2) {
            suggestionsContainer.style.display = 'none';
            return;
        }

        if (abortController) {
            abortController.abort();
        }
        abortController = new AbortController();

        loadingContainer.style.display = 'block';

        debounceTimer = setTimeout(async () => {
            try {
                const response = await GamesAPI.search(query);
                const items = response.results || [];
                renderHeaderSuggestions(items);
                loadingContainer.style.display = 'none';
            } catch (error) {
                console.error('Erro na busca do cabeçalho:', error);
                loadingContainer.style.display = 'none';
                if (error.name === 'AbortError') return;
            }
        }, 300);
    });

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            suggestionsContainer.style.display = 'none';
            input.value = '';
        }
    });

    document.addEventListener('click', (e) => {
        if (!input.contains(e.target) && !suggestionsContainer.contains(e.target)) {
            suggestionsContainer.style.display = 'none';
        }
    });

    function renderHeaderSuggestions(items) {
        suggestionsContainer.innerHTML = '';
        if (!items || items.length === 0) {
            suggestionsContainer.innerHTML =
                '<div class="suggestion-item" style="cursor:default; color: var(--text-muted); padding: 10px 14px;">Nenhum jogo encontrado</div>';
            suggestionsContainer.style.display = 'block';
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
                '<img src="' + cover + '" class="suggestion-cover" alt="Capa de ' + escapeHtml(game.name) + '" onerror="this.src=\'/static/images/placeholder.svg\'">' +
                '<div class="suggestion-info">' +
                '<div class="suggestion-name">' + escapeHtml(game.name) + '</div>' +
                '<div class="suggestion-meta">' + meta.join('  |  ') + '</div>' +
                '</div>';
            item.addEventListener('click', () => {
                input.value = game.name;
                suggestionsContainer.style.display = 'none';
                addGameToLibraryFromHeader(game);
            });
            suggestionsContainer.appendChild(item);
        });
        suggestionsContainer.style.display = 'block';
    }

    async function addGameToLibraryFromHeader(game) {
        try {
            const response = await LibraryAPI.addGame({
                external_id: game.id,
                name: game.name,
                slug: game.slug,
                source: game.source || 'global',
                cover_url: game.cover_url,
                release_date: game.release_date,
                developer: game.developer,
                publisher: game.publisher,
                genre: game.genre,
                platforms: game.platforms || [],
                franchise: game.franchise,
                official_site: game.official_site || '',
                trailer_url: game.trailer_url || '',
                description: game.description || '',
                source_info: game.source_info || {},
            });
            if (response.game_id) {
                showToast(game.name + ' adicionado à biblioteca!', 'success');
                if (typeof loadLibrary === 'function') {
                    loadLibrary();
                }
            }
        } catch (error) {
            if (error.message && error.message.includes('ja esta na biblioteca')) {
                showToast('Este jogo já está na sua biblioteca', 'warning');
            } else {
                showToast('Erro ao adicionar jogo', 'error');
            }
        }
    }
}

// Atualizar exibicao do usuario (removido - sem sistema de contas)
function updateUserDisplay(name) {
    // Nao ha mais identificacao de usuario
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Tema (cor principal) - funciona sem autenticacao via localStorage
function loadTheme() {
    try {
        const saved = localStorage.getItem('gamesinfo-theme');
        if (saved) {
            setTheme(saved, false);
        }
    } catch (error) {
        // localStorage pode nao estar disponível
    }
}

function setTheme(theme, save = true) {
    const html = document.documentElement;
    const radios = document.querySelectorAll('input[name="theme"]');

    html.setAttribute('data-theme', theme);

    // Marca o radio selecionado
    radios.forEach(radio => {
        radio.checked = radio.value === theme;
    });

    // Atualiza o indicador visual dos temas selecionados
    updateThemeVisual(theme);

    // Atualiza o texto do hint
    const hint = document.getElementById('theme-current');
    const themeNames = { black: 'Preto', white: 'Branco', brown: 'Marrom' };
    if (hint) hint.textContent = themeNames[theme] || theme;

    if (save) {
        try {
            localStorage.setItem('gamesinfo-theme', theme);
        } catch (error) {
            // Ignora se localStorage nao estiver disponível
        }
    }
}

function updateThemeVisual(theme) {
    // Remove selected de todas as opcoes
    document.querySelectorAll('.theme-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    // Adiciona selected na opcao correta
    const selected = document.getElementById('theme-option-' + theme);
    if (selected) {
        selected.classList.add('selected');
    }
    // Atualiza os checks
    ['black', 'white', 'brown'].forEach(t => {
        const check = document.getElementById('theme-check-' + t);
        if (check) {
            check.style.opacity = (t === theme) ? '1' : '0';
        }
    });
}

function selectTheme(theme) {
    setTheme(theme, true);
    showToast('Tema alterado para ' + { black: 'Preto', white: 'Branco', brown: 'Marrom' }[theme], 'success');
}

// Carrega a UI de configuracoes
function loadSettingsUI() {
    // Carrega o tema atual
    try {
        const saved = localStorage.getItem('gamesinfo-theme');
        if (saved) {
            updateThemeVisual(saved);
            const hint = document.getElementById('theme-current');
            const themeNames = { black: 'Preto', white: 'Branco', brown: 'Marrom' };
            if (hint) hint.textContent = themeNames[saved] || saved;
        }
    } catch (e) {}
}

// Pesos de Progresso
function saveWeights() {
    const ach = parseInt(document.getElementById('weight-achievements').value) || 50;
    const boss = parseInt(document.getElementById('weight-bosses').value) || 50;

    if (ach + boss !== 100) {
        showToast('Os pesos devem somar 100%', 'error');
        return;
    }

    weights = { achievements: ach, bosses: boss };
    showToast('Pesos atualizados', 'success');

    const path = window.location.pathname;
    const match = path.match(/^\/game\/(\d+)$/);
    if (match && typeof window.progressUI !== 'undefined') {
        window.progressUI.loadProgress(parseInt(match[1]), weights);
    }
}

async function createBackup() {
    try {
        const response = await BackupAPI.create();
        if (response.message) {
            showToast('Backup criado: ' + response.filename, 'success');
        } else {
            showToast('Erro ao criar backup: ' + (response.error || 'desconhecido'), 'error');
        }
    } catch (error) {
        showToast('Backup não disponível nesta versão', 'info');
    }
}

// Funcoes globais para conquistas e chefes (chamadas pelo HTML)
function showAddAchievementForm() {
    const form = document.getElementById('add-achievement-form');
    if (form) form.style.display = 'flex';
}

function hideAddAchievementForm() {
    const form = document.getElementById('add-achievement-form');
    if (form) form.style.display = 'none';
}

async function addAchievement() {
    const nameInput = document.getElementById('new-ach-name');
    const descInput = document.getElementById('new-ach-desc');
    const iconInput = document.getElementById('new-ach-icon');
    if (!nameInput) return;

    const name = nameInput.value.trim();
    const desc = descInput ? descInput.value.trim() : '';
    const icon = iconInput ? iconInput.value.trim() : '';

    const path = window.location.pathname;
    const match = path.match(/^\/game\/(\d+)$/);
    if (!match) {
        showToast('Nenhum jogo selecionado', 'error');
        return;
    }
    const gameId = parseInt(match[1]);

    if (!name) {
        showToast('Nome da conquista é obrigatório', 'error');
        return;
    }

    try {
        await AchievementsAPI.addAchievement(gameId, { name, description: desc, icon_url: icon });
        hideAddAchievementForm();
        if (nameInput) nameInput.value = '';
        if (descInput) descInput.value = '';
        if (iconInput) iconInput.value = '';
        await window.achievementsUI.loadAchievements(gameId);
        await window.progressUI.loadProgress(gameId, weights);
        showToast('Conquista adicionada', 'success');
    } catch (error) {
        showToast('Erro ao adicionar conquista', 'error');
    }
}

function showAddBossForm() {
    const form = document.getElementById('add-boss-form');
    if (form) form.style.display = 'flex';
}

function hideAddBossForm() {
    const form = document.getElementById('add-boss-form');
    if (form) form.style.display = 'none';
}

async function addBoss() {
    const nameInput = document.getElementById('new-boss-name');
    const descInput = document.getElementById('new-boss-desc');
    const imageInput = document.getElementById('new-boss-image');
    const notesInput = document.getElementById('new-boss-notes');
    if (!nameInput) return;

    const name = nameInput.value.trim();
    const desc = descInput ? descInput.value.trim() : '';
    const image = imageInput ? imageInput.value.trim() : '';
    const notes = notesInput ? notesInput.value.trim() : '';

    const path = window.location.pathname;
    const match = path.match(/^\/game\/(\d+)$/);
    if (!match) {
        showToast('Nenhum jogo selecionado', 'error');
        return;
    }
    const gameId = parseInt(match[1]);

    if (!name) {
        showToast('Nome do chefe é obrigatório', 'error');
        return;
    }

    try {
        await BossesAPI.addBoss(gameId, { name, description: desc, image_url: image, notes: notes });
        hideAddBossForm();
        if (nameInput) nameInput.value = '';
        if (descInput) descInput.value = '';
        if (imageInput) imageInput.value = '';
        if (notesInput) notesInput.value = '';
        await window.bossesUI.loadBosses(gameId);
        await window.progressUI.loadProgress(gameId, weights);
        showToast('Chefe adicionado', 'success');
    } catch (error) {
        showToast('Erro ao adicionar chefe', 'error');
    }
}

// Exporta para uso global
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

// Funcoes globais para mundos do Minecraft
let minecraftWorlds = [];
let farms = [];

// IndexedDB para armazenamento de mundos e farms
const DB_NAME = 'GamesInfoDB';
const DB_VERSION = 1;

function initMinecraftDB() {
    return new Promise((resolve, reject) => {
        if (!window.indexedDB) {
            resolve('localStorage');
            return;
        }
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains('worlds')) {
                db.createObjectStore('worlds', { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains('farms')) {
                db.createObjectStore('farms', { keyPath: 'id', autoIncrement: true });
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function dbGetAll(db, storeName) {
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const getAllReq = store.getAll();
        getAllReq.onsuccess = () => resolve(getAllReq.result);
        getAllReq.onerror = () => reject(getAllReq.error);
    });
}

function dbAdd(db, storeName, data) {
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const addReq = store.add(data);
        addReq.onsuccess = () => resolve(addReq.result);
        addReq.onerror = () => reject(addReq.error);
    });
}

function dbDelete(db, storeName, id) {
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const delReq = store.delete(id);
        delReq.onsuccess = () => resolve();
        delReq.onerror = () => reject(delReq.error);
    });
}

// Carrega mundos do Minecraft
async function loadMinecraftWorlds() {
    const grid = document.getElementById('minecraft-worlds-grid');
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
        minecraftWorlds = worlds;
        renderMinecraftWorlds(worlds);
    } catch (error) {
        console.error('Erro ao carregar mundos:', error);
    }
}

function renderMinecraftWorlds(worlds) {
    const grid = document.getElementById('minecraft-worlds-grid');
    if (!grid) return;

    grid.innerHTML = '';

    if (worlds.length === 0) {
        grid.innerHTML = '<p style="color:var(--text-muted); text-align:center; padding:24px;">Nenhum mundo importado ainda.</p>';
        return;
    }

    worlds.forEach((world, index) => {
        const card = document.createElement('div');
        card.className = 'world-card';
        const cover = world.cover_url || '/static/images/placeholder.svg';
        card.innerHTML = `
            <img src="${cover}" alt="Capa de ${escapeHtml(world.name)}" class="world-cover" onerror="this.src='/static/images/placeholder.svg'">
            <div class="world-info">
                <div class="world-name">${escapeHtml(world.name)}</div>
                <div class="world-date">${world.dateAdded}</div>
            </div>
            <div class="world-actions">
                <button class="icon-btn" title="Remover" onclick="removeMinecraftWorld(${world.id})">🗑️</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Importar mundo do Minecraft via arquivo ZIP/MCWORLD
function importMinecraftWorld() {
    const input = document.getElementById('minecraft-world-file');
    if (input) input.click();
}

function importMinecraftWorldZip(fileInput) {
    const file = fileInput.files[0];
    if (!file) return;

    if (!file.name.endsWith('.zip') && !file.name.endsWith('.mcworld')) {
        showToast('Selecione um arquivo .zip ou .mcworld valido', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
        try {
            const worldName = file.name.replace(/\.(zip|mcworld)$/i, '');
            const dateAdded = new Date().toLocaleDateString('pt-BR');

            const worldData = {
                name: worldName,
                dateAdded: dateAdded,
                cover_url: '/static/images/placeholder.svg',
                source: 'minecraft-import',
                fileName: file.name,
                fileSize: file.size,
                importedAt: new Date().toISOString()
            };

            let db = await initMinecraftDB();
            if (db === 'localStorage') {
                const stored = localStorage.getItem('gamesinfo_worlds');
                const worlds = stored ? JSON.parse(stored) : [];
                worlds.push(worldData);
                localStorage.setItem('gamesinfo_worlds', JSON.stringify(worlds));
                minecraftWorlds = worlds;
            } else {
                await dbAdd(db, 'worlds', worldData);
                const updated = await dbGetAll(db, 'worlds');
                minecraftWorlds = updated;
                db.close();
            }

            renderMinecraftWorlds(minecraftWorlds);
            showToast(' Mundo adicionado com sucesso! ', 'info');
        } catch (error) {
            console.error('Erro ao importar mundo:', error);
            showToast('Erro ao importar mundo', 'error');
        }
    };
    reader.onerror = () => {
        showToast('Erro ao ler o arquivo', 'error');
    };
    reader.readAsArrayBuffer(file);

    fileInput.value = '';
}

// Remover mundo do Minecraft
async function removeMinecraftWorld(worldId) {
    if (!confirm('Tem certeza que deseja remover este mundo?')) return;

    try {
        let db = await initMinecraftDB();
        if (db === 'localStorage') {
            const stored = localStorage.getItem('gamesinfo_worlds');
            const worlds = stored ? JSON.parse(stored) : [];
            const filtered = worlds.filter(w => w.id !== worldId);
            localStorage.setItem('gamesinfo_worlds', JSON.stringify(filtered));
            minecraftWorlds = filtered;
        } else {
            await dbDelete(db, 'worlds', worldId);
            const updated = await dbGetAll(db, 'worlds');
            minecraftWorlds = updated;
            db.close();
        }
        renderMinecraftWorlds(minecraftWorlds);
        showToast('Mundo removido', 'info');
    } catch (error) {
        console.error('Erro ao remover mundo:', error);
        showToast('Erro ao remover mundo', 'error');
    }
}

// Carrega farms
async function loadFarms() {
    const list = document.getElementById('farms-lista');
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
    const list = document.getElementById('farms-lista');
    if (!list) return;

    list.innerHTML = '';

    if (farmItems.length === 0) {
        list.innerHTML = '<p style="color:var(--text-muted); text-align:center; padding:24px;">Nenhuma farm cadastrada ainda.</p>';
        return;
    }

    farmItems.forEach((farm) => {
        const div = document.createElement('div');
        div.className = 'farm-item';
        const isChecked = farm.completed ? 'checked' : '';
        const checkMark = farm.completed ? '✓' : '';
        div.innerHTML = `
            <div class="farm-checkbox ${isChecked}" onclick="toggleFarm('${div.id}')" title="${farm.completed ? 'Desmarcar como concluída' : 'Marcar como concluída'}">${checkMark}</div>
            <div class="farm-name">${escapeHtml(farm.name)}</div>
        `;
        div.id = 'farm-' + (farm.id || Date.now());
        list.appendChild(div);
    });
}

function addFarmFromInput() {
    const input = document.getElementById('farm-cadastro-input');
    if (!input) return;

    const name = input.value.trim();

    if (!name) {
        showToast('Digite um nome para a farm', 'error');
        return;
    }

    // Verificar duplicatas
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

// Adicionar farm pressionando Enter no input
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
        if (farms.length === 0) {
            const list = document.getElementById('farms-lista');
            if (list) list.innerHTML = '<p style="color:var(--text-muted); text-align:center; padding:24px;">Nenhuma farm cadastrada ainda.</p>';
        }
    } catch (error) {
        console.error('Erro ao remover farm:', error);
    }
}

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
