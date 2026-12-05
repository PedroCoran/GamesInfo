/** GamesInfo - Controlador Principal
 * Navegacao entre views, nome do usuario, tema e inicializacao
 */

let weights = { achievements: 50, bosses: 50 };

// Navegacao entre abas
function initNav() {
    const buttons = document.querySelectorAll('.nav-item');
    const searchContainer = document.getElementById('search-container');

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

            // Mostra/oculta barra de pesquisa somente na aba Adicionar Jogos
            if (searchContainer) {
                if (view === 'add-game') {
                    searchContainer.style.display = 'block';
                } else {
                    searchContainer.style.display = 'none';
                }
            }

            // Carrega dados se for a biblioteca
            if (view === 'library' && typeof loadLibrary === 'function') {
                loadLibrary();
            }
        });
    });
}

// Inicializacao da pagina principal
function initMain() {
    initNav();

    // Verifica se o usuario ja tem nome salvo
    checkUserName();

    // Carrega o tema salvo
    loadTheme();

    // Carrega a biblioteca por default
    if (typeof loadLibrary === 'function') {
        loadLibrary();
    }
}

// Nome do Usuario
async function checkUserName() {
    try {
        const response = await UserAPI.getSettings();
        // O backend retorna diretamente { userName, theme }, não aninhado sob 'settings'
        const userName = response.userName || response.settings?.userName;

        if (userName) {
            updateUserDisplay(userName);
        } else {
            showWelcomeDialog();
        }
    } catch (error) {
        console.error('Erro ao verificar nome do usuario:', error);
        showWelcomeDialog();
    }
}

function showWelcomeDialog() {
    const overlay = document.getElementById('dialog-overlay');
    const dialog = document.getElementById('welcome-dialog');
    if (overlay) overlay.style.display = 'block';
    if (dialog) dialog.style.display = 'block';
}

function confirmUserName() {
    const input = document.getElementById('welcome-name');
    if (!input) return;

    const name = input.value.trim();

    if (!name) {
        showToast('Nome e obrigatorio', 'error');
        return;
    }

    if (name.length > 50) {
        showToast('Nome muito longo (maximo 50 caracteres)', 'error');
        return;
    }

    saveUserNameDirect(name);
}

async function saveUserNameDirect(name) {
    try {
        await UserAPI.saveSettings({ userName: name });
        updateUserDisplay(name);
        hideWelcomeDialog();
        showToast('Nome salvo com sucesso', 'success');
    } catch (error) {
        console.error('Erro ao salvar nome:', error);
        showToast('Erro ao salvar nome: ' + (error.message || 'Erro desconhecido'), 'error');
    }
}

async function saveUserName() {
    const input = document.getElementById('user-name');
    if (!input) return;

    const name = input.value.trim();

    if (!name) {
        showToast('Nome e obrigatorio', 'error');
        return;
    }

    if (name.length > 50) {
        showToast('Nome muito longo (maximo 50 caracteres)', 'error');
        return;
    }

    try {
        await UserAPI.saveSettings({ userName: name });
        updateUserDisplay(name);
        showToast('Nome salvo com sucesso', 'success');
    } catch (error) {
        console.error('Erro ao salvar nome:', error);
        showToast('Erro ao salvar nome: ' + (error.message || 'Erro desconhecido'), 'error');
    }
}

function updateUserDisplay(name) {
    const label = document.getElementById('user-label');
    if (label) label.textContent = name;

    const input = document.getElementById('user-name');
    if (input) input.value = name;
}

function hideWelcomeDialog() {
    const overlay = document.getElementById('dialog-overlay');
    const dialog = document.getElementById('welcome-dialog');
    if (overlay) overlay.style.display = 'none';
    if (dialog) dialog.style.display = 'none';
}

// Tema (cor principal)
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

    if (save) {
        try {
            localStorage.setItem('gamesinfo-theme', theme);
        } catch (error) {
            // Ignora se localStorage nao estiver disponível
        }
    }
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

    // Se estiver na pagina de um jogo, recarrega progresso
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
        showToast('Backup nao disponivel nesta versao', 'info');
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
        showToast('Nome da conquista e obrigatorio', 'error');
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
        showToast('Nome do chefe e obrigatorio', 'error');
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
window.saveWeights = saveWeights;
window.createBackup = createBackup;
window.saveUserName = saveUserName;
window.checkUserName = checkUserName;
window.loadTheme = loadTheme;
window.showAddAchievementForm = showAddAchievementForm;
window.hideAddAchievementForm = hideAddAchievementForm;
window.addAchievement = addAchievement;
window.showAddBossForm = showAddBossForm;
window.hideAddBossForm = hideAddBossForm;
window.addBoss = addBoss;